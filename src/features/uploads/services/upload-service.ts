import { getEnv } from "@/env";
import { toPhotoDto } from "@/features/photos/types/photo-dto";
import { activateReservation } from "@/features/uploads/services/upload-activation";
import { detectImage, SIGNATURE_BYTES } from "@/features/uploads/services/file-signature";
import { failReservation, reserveUpload } from "@/features/uploads/services/upload-reservation";
import { meterUpload, readHead } from "@/features/uploads/services/upload-stream";
import { AppError } from "@/lib/errors/app-error";
import { sanitizeFilename } from "@/lib/security/filename";
import { getStorage } from "@/lib/storage";
import { newId } from "@/lib/utils/ids";

interface UploadInput {
  body: ReadableStream<Uint8Array>;
  filename: string;
  albumId: string | null;
  actorId: string;
}

/**
 * Streams one original photo to storage. A PENDING reservation is written first so that any
 * crash or failure can be reconciled; the original bytes are never transformed.
 */
export async function uploadPhoto(input: UploadInput) {
  const env = getEnv();
  const filename = sanitizeFilename(input.filename);
  const reader = input.body.getReader();
  const head = await readHead(reader, SIGNATURE_BYTES);
  if (head.byteLength === 0) throw new AppError("VALIDATION_FAILED", "The file is empty.");
  const detected = await detectImage(head, filename, { allowHeic: env.ALLOW_HEIC, allowVideo: env.ALLOW_VIDEO });
  const storage = getStorage();
  const photoId = newId();
  const folder = `${env.CLOUDINARY_ROOT_FOLDER}/albums/${input.albumId ?? "unsorted"}`;
  const reservation = await reserveUpload({
    photoId,
    folder,
    filename,
    detected,
    albumId: input.albumId,
    actorId: input.actorId,
    provider: storage.name,
  });
  const maxMb = detected.kind === "video" ? env.MAX_VIDEO_SIZE_MB : env.MAX_UPLOAD_SIZE_MB;
  const metered = meterUpload(head, reader, maxMb * 1024 * 1024);
  try {
    const stored = await storage.uploadOriginal({
      publicId: photoId,
      folder,
      body: metered.stream,
      kind: detected.kind,
    });
    const { bytes, checksum } = metered.result();
    if (stored.bytes !== bytes) throw new AppError("STORAGE_UNAVAILABLE", "Upload verification failed. Please retry.");
    const activated = await activateReservation(photoId, {
      storageAssetId: stored.assetId,
      storagePublicId: stored.publicId,
      deliveryType: stored.deliveryType,
      width: stored.width,
      height: stored.height,
      sizeBytes: bytes,
      checksum,
    });
    return toPhotoDto(activated);
  } catch (error) {
    const cause = metered.failure() ?? (error instanceof AppError ? error : null);
    await failReservation(reservation, input.actorId, error);
    throw cause ?? new AppError("STORAGE_UNAVAILABLE", "Upload interrupted. Tap to retry.");
  }
}
