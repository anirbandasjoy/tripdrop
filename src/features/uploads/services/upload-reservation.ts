import { photosCollection } from "@/db/collections";
import type { PhotoDoc } from "@/db/types";
import { recordAudit } from "@/features/audit/audit-service";
import { enqueueCleanup } from "@/features/retention/cleanup-queue";
import type { DetectedImage } from "@/features/uploads/services/file-signature";
import { logger } from "@/lib/logger";
import type { StorageProviderName } from "@/lib/storage/types";

interface ReservationInput {
  photoId: string;
  albumId: string | null;
  actorId: string;
  folder: string;
  filename: string;
  detected: DetectedImage;
  provider: StorageProviderName;
}

/** Durable PENDING record written before any bytes reach storage. */
export async function reserveUpload(input: ReservationInput): Promise<PhotoDoc> {
  const now = new Date();
  const reservation: PhotoDoc = {
    _id: input.photoId,
    albumId: input.albumId,
    uploadedBy: input.actorId,
    storageProvider: input.provider,
    storageAssetId: null,
    storagePublicId: `${input.folder}/${input.photoId}`,
    resourceType: input.detected.kind,
    deliveryType: input.provider === "cloudinary" ? "authenticated" : "local",
    originalFilename: input.filename,
    mimeType: input.detected.mimeType,
    format: input.detected.format,
    width: 0,
    height: 0,
    sizeBytes: 0,
    checksum: null,
    status: "PENDING",
    uploadedAt: null,
    expiresAt: null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  await photosCollection().insertOne(reservation);
  return reservation;
}

/** Compensation: mark the reservation FAILED and queue deletion of any partially stored asset. */
export async function failReservation(photo: PhotoDoc, actorId: string, error: unknown) {
  logger.warn("Upload failed", { photoId: photo._id, error });
  const now = new Date();
  await photosCollection().updateOne(
    { _id: photo._id, status: "PENDING" },
    { $set: { status: "FAILED", failureReason: "Upload failed", updatedAt: now } },
  );
  await enqueueCleanup([photo], "UPLOAD_FAILED", now);
  await recordAudit({ action: "upload.failed", actorId, targetType: "photo", targetId: photo._id });
}
