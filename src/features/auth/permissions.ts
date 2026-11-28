/**
 * Single source of truth for who may do what. Used by services (enforcement) and by the UI
 * (to hide actions the viewer cannot perform). Viewing and downloading are open to every member.
 */
export interface Actor {
  userId: string;
  isSuperAdmin: boolean;
}

export const canDeletePhoto = (actor: Actor, photo: { uploadedBy: string }) =>
  actor.isSuperAdmin || photo.uploadedBy === actor.userId;

export const canManageAlbum = (actor: Actor, album: { createdBy: string }) =>
  actor.isSuperAdmin || album.createdBy === actor.userId;

/** Deleting every photo in an album can remove other people's photos, so it is super-admin only. */
export const canDeleteAlbumPhotos = (actor: Actor) => actor.isSuperAdmin;

export const canManageUsers = (actor: Actor) => actor.isSuperAdmin;
