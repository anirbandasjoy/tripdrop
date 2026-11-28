import { cleanupRunsCollection } from "@/db/collections";
import { recordAudit } from "@/features/audit/audit-service";
import { processDueJobs } from "@/features/retention/cleanup-worker";
import { reconcileOrphans, sweepExpiredPhotos } from "@/features/retention/expiry-sweeper";
import { logger } from "@/lib/logger";
import { newId } from "@/lib/utils/ids";

/**
 * One cleanup pass: expire → reconcile → delete from storage.
 * Idempotent and safe to run concurrently (all state transitions are atomic claims).
 */
export async function runCleanup() {
  const runId = newId();
  const startedAt = new Date();
  await cleanupRunsCollection().insertOne({
    _id: runId,
    startedAt,
    finishedAt: null,
    expiredQueued: 0,
    processed: 0,
    failed: 0,
    reconciled: 0,
    error: null,
  });
  try {
    const expiredQueued = await sweepExpiredPhotos(startedAt);
    const reconciled = await reconcileOrphans(startedAt);
    const { processed, failed } = await processDueJobs();
    const summary = { expiredQueued, reconciled, processed, failed };
    await cleanupRunsCollection().updateOne({ _id: runId }, { $set: { ...summary, finishedAt: new Date() } });
    logger.info("Cleanup run finished", summary);
    return summary;
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 200) : "Unknown error";
    await cleanupRunsCollection().updateOne({ _id: runId }, { $set: { error: message, finishedAt: new Date() } });
    await recordAudit({ action: "cleanup.run_failed" });
    throw error;
  }
}
