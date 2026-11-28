import { cleanupJobsCollection } from "@/db/collections";
import type { CleanupJobDoc, PhotoDoc } from "@/db/types";
import { newId } from "@/lib/utils/ids";

/** Idempotently enqueues one storage-deletion job per photo (unique on photoId). */
export async function enqueueCleanup(photos: PhotoDoc[], reason: CleanupJobDoc["reason"], now = new Date()) {
  if (photos.length === 0) return;
  await cleanupJobsCollection().bulkWrite(
    photos.map((photo) => ({
      updateOne: {
        filter: { photoId: photo._id },
        update: {
          $setOnInsert: {
            _id: newId(),
            photoId: photo._id,
            reason,
            storageProvider: photo.storageProvider,
            storagePublicId: photo.storagePublicId,
            resourceType: photo.resourceType,
            deliveryType: photo.deliveryType,
            status: "PENDING",
            attempts: 0,
            nextAttemptAt: now,
            lockedUntil: null,
            lastError: null,
            completedAt: null,
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
      },
    })),
    { ordered: false },
  );
}

const BASE_DELAY_MS = 60_000;
const MAX_DELAY_MS = 6 * 60 * 60 * 1000;

/** Exponential backoff with ±20% jitter: 1m, 2m, 4m … capped at 6h. */
export function nextRetryDelay(attempts: number, random: () => number = Math.random) {
  const exponential = Math.min(BASE_DELAY_MS * 2 ** Math.max(0, attempts - 1), MAX_DELAY_MS);
  return Math.round(exponential * (0.8 + random() * 0.4));
}
