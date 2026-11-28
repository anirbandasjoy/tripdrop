import { markPhotosDeleting } from "@/features/photos/repositories/photo-repository";
import { enqueueCleanup } from "@/features/retention/cleanup-queue";
import { processDueJobs } from "@/features/retention/cleanup-worker";
import { runAfterResponse } from "@/features/retention/run-after-response";

/** Marks every active photo in an album for deletion and queues storage cleanup. */
export async function deletePhotosInAlbum(albumId: string) {
  const transitioned = await markPhotosDeleting({ albumId });
  await enqueueCleanup(transitioned, "USER_DELETED");
  runAfterResponse("Inline cleanup", () => processDueJobs(Math.min(transitioned.length + 5, 200)));
  return transitioned.length;
}
