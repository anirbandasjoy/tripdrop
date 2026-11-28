import type { PhotoDoc } from "@/db/types";
import { recordAudit } from "@/features/audit/audit-service";
import { canDeletePhoto, type Actor } from "@/features/auth/permissions";
import {
  countPhotos,
  findActivePhoto,
  findActivePhotosByFilter,
  findActivePhotosByIds,
  findPhotoById,
  listPhotosPage,
  markPhotosDeleting,
} from "@/features/photos/repositories/photo-repository";
import { MAX_SELECTION, type GalleryQuery, type Selection } from "@/features/photos/schemas/gallery-query";
import { toPhotoDto, type PhotoPage } from "@/features/photos/types/photo-dto";
import { enqueueCleanup } from "@/features/retention/cleanup-queue";
import { processDueJobs } from "@/features/retention/cleanup-worker";
import { runAfterResponse } from "@/features/retention/run-after-response";
import { getUserNames } from "@/features/users/repositories/user-directory";
import { AppError, expired, notFound } from "@/lib/errors/app-error";

/** Maps photos to DTOs with uploader names resolved in a single query. */
export async function toPhotoDtos(photos: PhotoDoc[]) {
  const nameOf = await getUserNames(photos.map((photo) => photo.uploadedBy));
  return photos.map((photo) => toPhotoDto(photo, nameOf));
}

export async function listPhotos(query: GalleryQuery, viewerId?: string): Promise<PhotoPage> {
  const [page, total] = await Promise.all([
    listPhotosPage(query, viewerId),
    query.cursor ? null : countPhotos(query, viewerId),
  ]);
  return { items: await toPhotoDtos(page.items), nextCursor: page.nextCursor, total };
}

/** Returns an accessible photo or throws 410 (expired/deleted) / 404. */
export async function getAccessiblePhoto(id: string): Promise<PhotoDoc> {
  const photo = await findActivePhoto(id);
  if (photo) return photo;
  const existing = await findPhotoById(id);
  if (existing && existing.status !== "PENDING" && existing.status !== "FAILED") throw expired();
  throw notFound("Photograph");
}

/** Resolves a selection to active photos, enforcing the server-side selection limit. */
export async function resolveSelection(selection: Selection, viewerId?: string): Promise<PhotoDoc[]> {
  if ("ids" in selection) return findActivePhotosByIds(selection.ids);
  return findActivePhotosByFilter(selection.filter, selection.excludeIds, MAX_SELECTION, viewerId);
}

/**
 * Deletes photos the actor is allowed to delete (own photos; everything for the super admin).
 * They become inaccessible immediately; storage deletion is queued and retried by the cron job.
 */
export async function deletePhotos(selection: Selection, actor: Actor) {
  const targets = await resolveSelection(selection, actor.userId);
  const allowed = targets.filter((photo) => canDeletePhoto(actor, photo)).map((photo) => photo._id);
  const skipped = targets.length - allowed.length;
  if (allowed.length === 0) {
    if (skipped > 0) throw new AppError("FORBIDDEN", "You can only delete photos you uploaded.");
    return { deleted: 0, skipped };
  }
  const transitioned = await markPhotosDeleting({ _id: { $in: allowed } });
  await enqueueCleanup(transitioned, "USER_DELETED");
  await recordAudit({
    action: "photo.deleted",
    actorId: actor.userId,
    targetType: "photo",
    targetId: transitioned.length === 1 ? transitioned[0]._id : null,
    meta: { count: transitioned.length, skipped },
  });
  runAfterResponse("Inline cleanup", () => processDueJobs(transitioned.length + 5));
  return { deleted: transitioned.length, skipped };
}
