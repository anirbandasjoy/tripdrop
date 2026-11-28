import { markPhotosDeleting } from "@/features/photos/repositories/photo-repository";
import { enqueueCleanup } from "@/features/retention/cleanup-queue";
import { processDueJobs } from "@/features/retention/cleanup-worker";
import { logger } from "@/lib/logger";

/** Marks every active photo in an album for deletion and queues storage cleanup. */
export async function deletePhotosInAlbum(albumId: string) {
  const transitioned = await markPhotosDeleting({ albumId });
  await enqueueCleanup(transitioned, "USER_DELETED");
  void processDueJobs(Math.min(transitioned.length + 5, 200)).catch((error) =>
    logger.error("Inline cleanup failed", { error }),
  );
  return transitioned.length;
}
