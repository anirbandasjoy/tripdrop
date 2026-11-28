import { albumsCollection, photosCollection } from "@/db/collections";
import type { AlbumDoc } from "@/db/types";
import { activePhotoFilter } from "@/features/photos/repositories/photo-filters";

export interface AlbumStats {
  photoCount: number;
  sizeBytes: number;
  lastUploadAt: Date | null;
  latestPhotoId: string | null;
}

const EMPTY_STATS: AlbumStats = { photoCount: 0, sizeBytes: 0, lastUploadAt: null, latestPhotoId: null };

export const findAlbum = (id: string) => albumsCollection().findOne({ _id: id });

export async function listAlbumDocs(search?: string) {
  const filter = search ? { nameLower: { $regex: search.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") } } : {};
  return albumsCollection().find(filter).sort({ updatedAt: -1 }).limit(500).toArray();
}

export async function insertAlbum(album: AlbumDoc) {
  await albumsCollection().insertOne(album);
  return album;
}

export async function updateAlbumDoc(id: string, update: Partial<AlbumDoc>) {
  return albumsCollection().findOneAndUpdate({ _id: id }, { $set: update }, { returnDocument: "after" });
}

export async function deleteAlbumDoc(id: string) {
  await albumsCollection().deleteOne({ _id: id });
}

/** One aggregation for all requested albums — avoids N+1 queries. */
export async function albumStats(albumIds: string[], now = new Date()) {
  const rows = await photosCollection()
    .aggregate<{ _id: string } & AlbumStats>([
      { $match: { ...activePhotoFilter(now), albumId: { $in: albumIds } } },
      { $sort: { uploadedAt: -1 } },
      {
        $group: {
          _id: "$albumId",
          photoCount: { $sum: 1 },
          sizeBytes: { $sum: "$sizeBytes" },
          lastUploadAt: { $max: "$uploadedAt" },
          latestPhotoId: { $first: "$_id" },
        },
      },
    ])
    .toArray();
  const byAlbum = new Map(rows.map((row) => [row._id, row]));
  return (id: string): AlbumStats => byAlbum.get(id) ?? EMPTY_STATS;
}

export async function activeCoverIds(photoIds: string[]) {
  if (photoIds.length === 0) return new Set<string>();
  const docs = await photosCollection()
    .find({ _id: { $in: photoIds }, ...activePhotoFilter() }, { projection: { _id: 1 } })
    .toArray();
  return new Set(docs.map((doc) => doc._id));
}

export async function detachPhotosFromAlbum(albumId: string) {
  await photosCollection().updateMany({ albumId }, { $set: { albumId: null, updatedAt: new Date() } });
}
