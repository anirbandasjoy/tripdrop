import { z } from "zod";
import { idSchema } from "@/lib/utils/ids";

export const SORT_OPTIONS = ["newest", "oldest", "name", "size"] as const;
export const EXPIRY_FILTERS = ["all", "soon", "later"] as const;

export const galleryFilterSchema = z.object({
  q: z.string().trim().max(120).optional(),
  albumId: z.union([idSchema, z.literal("none")]).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  expiry: z.enum(EXPIRY_FILTERS).default("all"),
  sort: z.enum(SORT_OPTIONS).default("newest"),
  /** "1" = only photos uploaded by the current user. */
  mine: z.enum(["1"]).optional(),
});

export const galleryQuerySchema = galleryFilterSchema.extend({
  cursor: z.string().max(500).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(48),
});

export type GalleryFilter = z.infer<typeof galleryFilterSchema>;
export type GalleryQuery = z.infer<typeof galleryQuerySchema>;

export const MAX_SELECTION = 500;

/** A scalable selection: explicit ids, or "everything matching a filter" minus exclusions. */
export const selectionSchema = z.union([
  z.object({ ids: z.array(idSchema).min(1).max(MAX_SELECTION) }),
  z.object({
    all: z.literal(true),
    filter: galleryFilterSchema,
    excludeIds: z.array(idSchema).max(MAX_SELECTION).default([]),
  }),
]);

export type Selection = z.infer<typeof selectionSchema>;
export type SelectionInput = z.input<typeof selectionSchema>;

export function searchParamsToObject(params: URLSearchParams) {
  return Object.fromEntries([...params.entries()].filter(([, value]) => value !== ""));
}
