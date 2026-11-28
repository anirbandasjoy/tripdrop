import { z } from "zod";
import { idSchema } from "@/lib/utils/ids";

const name = z.string().trim().min(1, "Album name is required").max(80, "Keep album names under 80 characters");
const description = z.string().trim().max(500, "Keep descriptions under 500 characters");

export const createAlbumSchema = z.object({
  name,
  description: description.nullish().transform((value) => value || null),
});

export const updateAlbumSchema = z
  .object({
    name: name.optional(),
    description: description.nullable().optional(),
    coverPhotoId: idSchema.nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "Nothing to update");

export const deleteAlbumSchema = z.object({
  deletePhotos: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

export const albumListQuerySchema = z.object({ q: z.string().trim().max(80).optional() });

export type CreateAlbumInput = z.infer<typeof createAlbumSchema>;
export type UpdateAlbumInput = z.infer<typeof updateAlbumSchema>;
