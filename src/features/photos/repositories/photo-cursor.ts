import type { Filter, Sort } from "mongodb";
import { z } from "zod";
import type { PhotoDoc } from "@/db/types";
import type { GalleryFilter } from "@/features/photos/schemas/gallery-query";

type SortKey = GalleryFilter["sort"];
type SortField = "uploadedAt" | "originalFilename" | "sizeBytes";

const SORTS: Record<SortKey, { field: SortField; direction: 1 | -1 }> = {
  newest: { field: "uploadedAt", direction: -1 },
  oldest: { field: "uploadedAt", direction: 1 },
  name: { field: "originalFilename", direction: 1 },
  size: { field: "sizeBytes", direction: -1 },
};

const cursorSchema = z.object({ v: z.union([z.string(), z.number()]), id: z.string() });

export function sortFor(key: SortKey): Sort {
  const { field, direction } = SORTS[key];
  return { [field]: direction, _id: direction };
}

export function encodeCursor(key: SortKey, photo: PhotoDoc) {
  const { field } = SORTS[key];
  const raw = photo[field];
  const value = raw instanceof Date ? raw.toISOString() : raw;
  return Buffer.from(JSON.stringify({ v: value, id: photo._id })).toString("base64url");
}

/** Keyset pagination predicate; returns null for an absent or malformed cursor. */
export function cursorFilter(key: SortKey, cursor: string | undefined): Filter<PhotoDoc> | null {
  if (!cursor) return null;
  let decoded: z.infer<typeof cursorSchema>;
  try {
    decoded = cursorSchema.parse(JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")));
  } catch {
    return null;
  }
  const { field, direction } = SORTS[key];
  const value = field === "uploadedAt" ? new Date(String(decoded.v)) : decoded.v;
  const op = direction === 1 ? "$gt" : "$lt";
  return {
    $or: [{ [field]: { [op]: value } }, { [field]: value, _id: { [op]: decoded.id } }],
  } as Filter<PhotoDoc>;
}
