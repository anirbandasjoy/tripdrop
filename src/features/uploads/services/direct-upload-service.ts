import { photosCollection } from "@/db/collections";
import { getEnv } from "@/env";
import type { Actor } from "@/features/auth/permissions";
import { toPhotoDtos } from "@/features/photos/services/photo-service";
import { allowedFormats, classifyFormat, formatFromFilename } from "@/features/uploads/lib/media-types";
import { activateReservation } from "@/features/uploads/services/upload-activation";
import { failReservation, reserveUpload } from "@/features/uploads/services/upload-reservation";
import { AppError, notFound } from "@/lib/errors/app-error";
import { sanitizeFilename } from "@/lib/security/filename";
import { fetchUploadedResource, signDirectUpload } from "@/lib/storage/cloudinary-direct";
import { newId } from "@/lib/utils/ids";

const policy = () => ({ allowHeic: getEnv().ALLOW_HEIC, allowVideo: getEnv().ALLOW_VIDEO });
const maxBytes = (kind: "image" | "video") =>
  (kind === "video" ? getEnv().MAX_VIDEO_SIZE_MB : getEnv().MAX_UPLOAD_SIZE_MB) * 1024 * 1024;

/**
 * Step 1 of a browser → Cloudinary upload: reserve a PENDING record and sign an upload that can
 * only create that exact asset. Bytes never pass through our servers (no 4.5 MB function limit).
 */
export async function startDirectUpload(input: {
  filename: string;
  size: number;
  albumId: string | null;
  actorId: string;
}) {
  const env = getEnv();
  if (env.STORAGE_DRIVER !== "cloudinary") throw new AppError("CONFLICT", "Direct uploads require Cloudinary storage.");
  const filename = sanitizeFilename(input.filename);
  const media = classifyFormat(formatFromFilename(filename), policy());
  if (!media) throw new AppError("UNSUPPORTED_MEDIA_TYPE", "This file is not a supported photo or video.");
  if (input.size > maxBytes(media.kind)) {
    throw new AppError(
      "PAYLOAD_TOO_LARGE",
      `${media.kind === "video" ? "Videos" : "Photos"} must be ${maxBytes(media.kind) / 1024 / 1024} MB or smaller.`,
    );
  }
  const photoId = newId();
  const folder = `${env.CLOUDINARY_ROOT_FOLDER}/albums/${input.albumId ?? "unsorted"}`;
  const reservation = await reserveUpload({
    photoId,
    folder,
    filename,
    detected: media,
    albumId: input.albumId,
    actorId: input.actorId,
    provider: "cloudinary",
  });
  const ticket = signDirectUpload({
    publicId: reservation.storagePublicId,
    folder,
    kind: media.kind,
    formats: allowedFormats(media.kind, policy()),
  });
  return { photoId, kind: media.kind, ...ticket };
}

/** Step 2: confirm with Cloudinary what was really stored, enforce limits, then activate. */
export async function completeDirectUpload(photoId: string, actor: Actor, reportedDurationSec: number | null = null) {
  const photo = await photosCollection().findOne({ _id: photoId, status: "PENDING", uploadedBy: actor.userId });
  if (!photo) throw notFound("Upload");
  const kind = photo.resourceType === "video" ? "video" : "image";
  const stored = await fetchUploadedResource(photo.storagePublicId, kind);
  const media = stored ? classifyFormat(stored.format, policy()) : null;
  const problem = !stored
    ? new AppError("VALIDATION_FAILED", "The upload did not reach storage. Please retry.")
    : !media || media.kind !== kind
      ? new AppError("UNSUPPORTED_MEDIA_TYPE", "This file is not a supported photo or video.")
      : stored.bytes > maxBytes(kind)
        ? new AppError("PAYLOAD_TOO_LARGE", "This file is larger than the allowed size.")
        : null;
  if (problem || !stored || !media) {
    await failReservation(photo, actor.userId, problem);
    throw problem;
  }
  const activated = await activateReservation(photoId, {
    storageAssetId: stored.assetId,
    width: stored.width,
    height: stored.height,
    sizeBytes: stored.bytes,
    checksum: null,
    format: media.format,
    mimeType: media.mimeType,
    durationSec: kind === "video" ? (stored.durationSec ?? reportedDurationSec) : null,
  });
  const [dto] = await toPhotoDtos([activated]);
  return dto;
}
