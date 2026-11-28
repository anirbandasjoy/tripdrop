import { MS_PER_DAY } from "@/config/app";
import { photosCollection } from "@/db/collections";
import type { PhotoDoc } from "@/db/types";
import { getEnv } from "@/env";
import { AppError } from "@/lib/errors/app-error";

type ActivationFields = Pick<PhotoDoc, "storageAssetId" | "width" | "height" | "sizeBytes" | "checksum"> &
  Partial<Pick<PhotoDoc, "storagePublicId" | "deliveryType" | "format" | "mimeType" | "durationSec">>;

/** PENDING → ACTIVE. The 7-day retention clock starts at this exact moment. */
export async function activateReservation(photoId: string, fields: ActivationFields) {
  const uploadedAt = new Date();
  const activated = await photosCollection().findOneAndUpdate(
    { _id: photoId, status: "PENDING" },
    {
      $set: {
        ...fields,
        status: "ACTIVE",
        uploadedAt,
        expiresAt: new Date(uploadedAt.getTime() + getEnv().PHOTO_RETENTION_DAYS * MS_PER_DAY),
        updatedAt: uploadedAt,
      },
    },
    { returnDocument: "after" },
  );
  if (!activated) throw new AppError("CONFLICT", "Upload was cancelled.");
  return activated;
}
