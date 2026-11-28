import type { Filter } from "mongodb";
import { EXPIRING_SOON_MS } from "@/config/app";
import type { PhotoDoc } from "@/db/types";
import type { GalleryFilter } from "@/features/photos/schemas/gallery-query";

/** Every read of user-visible photos must go through this predicate. */
export function activePhotoFilter(now: Date = new Date()): Filter<PhotoDoc> {
  return { status: "ACTIVE", expiresAt: { $gt: now } };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildGalleryFilter(filter: GalleryFilter, now: Date = new Date(), viewerId?: string): Filter<PhotoDoc> {
  const query: Filter<PhotoDoc> = activePhotoFilter(now);
  const and: Filter<PhotoDoc>[] = [];
  if (filter.q) query.originalFilename = { $regex: escapeRegex(filter.q), $options: "i" };
  if (filter.mine && viewerId) query.uploadedBy = viewerId;
  if (filter.albumId) query.albumId = filter.albumId === "none" ? null : filter.albumId;
  if (filter.from || filter.to) {
    query.uploadedAt = {
      ...(filter.from ? { $gte: filter.from } : {}),
      ...(filter.to ? { $lte: filter.to } : {}),
    };
  }
  const soon = new Date(now.getTime() + EXPIRING_SOON_MS);
  if (filter.expiry === "soon") and.push({ expiresAt: { $gt: now, $lte: soon } });
  if (filter.expiry === "later") and.push({ expiresAt: { $gt: soon } });
  return and.length ? { ...query, $and: and } : query;
}
