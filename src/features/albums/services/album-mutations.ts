import type { AlbumDoc } from "@/db/types";
import { recordAudit } from "@/features/audit/audit-service";
import {
  deleteAlbumDoc,
  detachPhotosFromAlbum,
  findAlbum,
  insertAlbum,
  updateAlbumDoc,
} from "@/features/albums/repositories/album-repository";
import type { CreateAlbumInput, UpdateAlbumInput } from "@/features/albums/schemas/album-schemas";
import { getAlbum } from "@/features/albums/services/album-service";
import { canDeleteAlbumPhotos, canManageAlbum, type Actor } from "@/features/auth/permissions";
import { deletePhotosInAlbum } from "@/features/photos/services/photo-bulk-service";
import { AppError, notFound } from "@/lib/errors/app-error";
import { newId } from "@/lib/utils/ids";

export async function createAlbum(input: CreateAlbumInput, actorId: string) {
  const now = new Date();
  const album = await insertAlbum({
    _id: newId(),
    name: input.name,
    nameLower: input.name.toLowerCase(),
    description: input.description,
    coverPhotoId: null,
    createdBy: actorId,
    createdAt: now,
    updatedAt: now,
  });
  await recordAudit({ action: "album.created", actorId, targetType: "album", targetId: album._id });
  return getAlbum(album._id);
}

async function findManageableAlbum(id: string, actor: Actor) {
  const album = await findAlbum(id);
  if (!album) throw notFound("Album");
  if (!canManageAlbum(actor, album))
    throw new AppError("FORBIDDEN", "Only the album creator or the super admin can change it.");
  return album;
}

export async function updateAlbum(id: string, input: UpdateAlbumInput, actor: Actor) {
  await findManageableAlbum(id, actor);
  const update: Partial<AlbumDoc> = { updatedAt: new Date() };
  if (input.name !== undefined) Object.assign(update, { name: input.name, nameLower: input.name.toLowerCase() });
  if (input.description !== undefined) update.description = input.description || null;
  if (input.coverPhotoId !== undefined) update.coverPhotoId = input.coverPhotoId;
  const updated = await updateAlbumDoc(id, update);
  if (!updated) throw notFound("Album");
  return getAlbum(id);
}

/** Deletes an album. Photos are either permanently deleted or kept as unsorted photos. */
export async function deleteAlbum(id: string, deletePhotos: boolean, actor: Actor) {
  await findManageableAlbum(id, actor);
  if (deletePhotos && !canDeleteAlbumPhotos(actor)) {
    throw new AppError("FORBIDDEN", "Only the super admin can delete everyone's photos in an album.");
  }
  const actorId = actor.userId;
  const photosDeleted = deletePhotos ? await deletePhotosInAlbum(id) : 0;
  if (!deletePhotos) await detachPhotosFromAlbum(id);
  await deleteAlbumDoc(id);
  await recordAudit({ action: "album.deleted", actorId, targetType: "album", targetId: id, meta: { photosDeleted } });
  return { photosDeleted };
}
