import { photosCollection } from "@/db/collections";
import { markPhotosDeleting } from "@/features/photos/repositories/photo-repository";
import { enqueueCleanup } from "@/features/retention/cleanup-queue";

const SWEEP_BATCH = 500;
const STALE_PENDING_MS = 60 * 60 * 1000;
const ORPHAN_DELETING_MS = 10 * 60 * 1000;

/** Moves expired ACTIVE photos to DELETING and queues storage deletion. */
export async function sweepExpiredPhotos(now = new Date()) {
  let queued = 0;
  for (;;) {
    const expired = await photosCollection()
      .find({ status: "ACTIVE", expiresAt: { $lte: now } }, { projection: { _id: 1 } })
      .limit(SWEEP_BATCH)
      .toArray();
    if (expired.length === 0) return queued;
    const transitioned = await markPhotosDeleting({ _id: { $in: expired.map((photo) => photo._id) } }, now);
    await enqueueCleanup(transitioned, "EXPIRED", now);
    queued += transitioned.length;
    if (expired.length < SWEEP_BATCH) return queued;
  }
}

/**
 * Reconciliation for partial failures between MongoDB and storage:
 * - uploads stuck in PENDING (process crashed mid-upload) become FAILED and their asset is deleted;
 * - DELETING photos whose job was never written get one (upsert is a no-op otherwise).
 */
export async function reconcileOrphans(now = new Date()) {
  const photos = photosCollection();
  const stalePending = await photos
    .find({ status: "PENDING", createdAt: { $lt: new Date(now.getTime() - STALE_PENDING_MS) } })
    .limit(SWEEP_BATCH)
    .toArray();
  if (stalePending.length) {
    await photos.updateMany(
      { _id: { $in: stalePending.map((photo) => photo._id) }, status: "PENDING" },
      { $set: { status: "FAILED", failureReason: "Upload did not complete", updatedAt: now } },
    );
    await enqueueCleanup(stalePending, "UPLOAD_FAILED", now);
  }
  const orphaned = await photos
    .find({
      status: { $in: ["DELETING", "DELETION_FAILED"] },
      updatedAt: { $lt: new Date(now.getTime() - ORPHAN_DELETING_MS) },
    })
    .limit(SWEEP_BATCH)
    .toArray();
  await enqueueCleanup(orphaned, "USER_DELETED", now);
  return stalePending.length;
}
