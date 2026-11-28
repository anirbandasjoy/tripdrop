import { cleanupJobsCollection, photosCollection } from "@/db/collections";
import type { CleanupJobDoc } from "@/db/types";
import { recordAudit } from "@/features/audit/audit-service";
import { nextRetryDelay } from "@/features/retention/cleanup-queue";
import { getStorage } from "@/lib/storage";
import { logger } from "@/lib/logger";

const LOCK_MS = 5 * 60 * 1000;
const MARK_FAILED_AFTER_ATTEMPTS = 3;

/** Claims one due job atomically, so concurrent workers never process the same job. */
async function claimJob(now: Date) {
  return cleanupJobsCollection().findOneAndUpdate(
    {
      $or: [
        { status: { $in: ["PENDING", "FAILED"] }, nextAttemptAt: { $lte: now } },
        { status: "PROCESSING", lockedUntil: { $lt: now } },
      ],
    },
    {
      $set: { status: "PROCESSING", lockedUntil: new Date(now.getTime() + LOCK_MS), updatedAt: now },
      $inc: { attempts: 1 },
    },
    { sort: { nextAttemptAt: 1 }, returnDocument: "after" },
  );
}

async function completeJob(job: CleanupJobDoc, now: Date) {
  await cleanupJobsCollection().updateOne(
    { _id: job._id },
    { $set: { status: "DONE", completedAt: now, lockedUntil: null, lastError: null, updatedAt: now } },
  );
  // Keep a minimal tombstone; strip filename, checksum and storage references.
  await photosCollection().updateOne(
    { _id: job.photoId },
    {
      $set: { status: "DELETED", deletedAt: now, updatedAt: now },
      $unset: { originalFilename: "", checksum: "", storageAssetId: "", deletionToken: "", failureReason: "" },
    },
  );
  await recordAudit({
    action: "photo.purged",
    targetType: "photo",
    targetId: job.photoId,
    meta: { reason: job.reason },
  });
}

async function failJob(job: CleanupJobDoc, error: unknown, now: Date) {
  const message = error instanceof Error ? error.message.slice(0, 200) : "Unknown error";
  const nextAttemptAt = new Date(now.getTime() + nextRetryDelay(job.attempts));
  await cleanupJobsCollection().updateOne(
    { _id: job._id },
    { $set: { status: "FAILED", lockedUntil: null, lastError: message, nextAttemptAt, updatedAt: now } },
  );
  if (job.attempts >= MARK_FAILED_AFTER_ATTEMPTS) {
    await photosCollection().updateOne(
      { _id: job.photoId, status: { $in: ["DELETING", "FAILED"] } },
      { $set: { status: "DELETION_FAILED", updatedAt: now } },
    );
  }
  await recordAudit({
    action: "cleanup.failed",
    targetType: "photo",
    targetId: job.photoId,
    meta: { attempts: job.attempts },
  });
  logger.warn("Cleanup job failed", { jobId: job._id, attempts: job.attempts, error: message });
}

/** Processes due cleanup jobs until none remain or the limit is reached. */
export async function processDueJobs(limit = 200) {
  let processed = 0;
  let failed = 0;
  for (let index = 0; index < limit; index += 1) {
    const now = new Date();
    const job = await claimJob(now);
    if (!job) break;
    try {
      await getStorage(job.storageProvider).deleteAsset(job);
      await completeJob(job, new Date());
      processed += 1;
    } catch (error) {
      await failJob(job, error, new Date());
      failed += 1;
    }
  }
  return { processed, failed };
}
