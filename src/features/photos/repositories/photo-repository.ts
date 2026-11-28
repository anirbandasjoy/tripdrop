import type { Filter } from "mongodb";
import { photosCollection } from "@/db/collections";
import type { PhotoDoc } from "@/db/types";
import { cursorFilter, encodeCursor, sortFor } from "@/features/photos/repositories/photo-cursor";
import { activePhotoFilter, buildGalleryFilter } from "@/features/photos/repositories/photo-filters";
import type { GalleryFilter, GalleryQuery } from "@/features/photos/schemas/gallery-query";

export async function findPhotoById(id: string) {
  return photosCollection().findOne({ _id: id });
}

export async function findActivePhoto(id: string, now = new Date()) {
  return photosCollection().findOne({ _id: id, ...activePhotoFilter(now) });
}

export async function listPhotosPage(query: GalleryQuery, viewerId?: string, now = new Date()) {
  const base = buildGalleryFilter(query, now, viewerId);
  const after = cursorFilter(query.sort, query.cursor);
  const filter: Filter<PhotoDoc> = after ? { $and: [base, after] } : base;
  const docs = await photosCollection()
    .find(filter)
    .sort(sortFor(query.sort))
    .limit(query.limit + 1)
    .toArray();
  const hasMore = docs.length > query.limit;
  const items = hasMore ? docs.slice(0, query.limit) : docs;
  const last = items.at(-1);
  return { items, nextCursor: hasMore && last ? encodeCursor(query.sort, last) : null };
}

export async function countPhotos(filter: GalleryFilter, viewerId?: string, now = new Date()) {
  return photosCollection().countDocuments(buildGalleryFilter(filter, now, viewerId));
}

/** Resolves photo documents for explicit ids, keeping only ones that are still active. */
export async function findActivePhotosByIds(ids: string[], now = new Date()) {
  return photosCollection()
    .find({ _id: { $in: ids }, ...activePhotoFilter(now) })
    .sort({ uploadedAt: 1, _id: 1 })
    .toArray();
}

export async function findActivePhotosByFilter(
  filter: GalleryFilter,
  excludeIds: string[],
  limit: number,
  viewerId?: string,
) {
  const base = buildGalleryFilter(filter, new Date(), viewerId);
  const query: Filter<PhotoDoc> = excludeIds.length ? { ...base, _id: { $nin: excludeIds } } : base;
  return photosCollection().find(query).sort(sortFor(filter.sort)).limit(limit).toArray();
}

export async function findActivePhotosInAlbum(albumId: string, limit: number) {
  return photosCollection()
    .find({ albumId, ...activePhotoFilter() })
    .sort({ uploadedAt: 1, _id: 1 })
    .limit(limit)
    .toArray();
}

/**
 * Atomically moves photos out of ACTIVE so they become inaccessible immediately.
 * A unique token identifies exactly the photos this call transitioned (safe under concurrency).
 */
export async function markPhotosDeleting(filter: Filter<PhotoDoc>, now = new Date()) {
  const deletionToken = crypto.randomUUID();
  const collection = photosCollection();
  await collection.updateMany(
    { ...filter, status: "ACTIVE" },
    { $set: { status: "DELETING", deletionToken, updatedAt: now } },
  );
  return collection.find({ deletionToken }).toArray();
}
