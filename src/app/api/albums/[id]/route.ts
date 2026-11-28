import { deleteAlbumSchema, updateAlbumSchema } from "@/features/albums/schemas/album-schemas";
import { getAlbum } from "@/features/albums/services/album-service";
import { deleteAlbum, updateAlbum } from "@/features/albums/services/album-mutations";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { readJson, route } from "@/lib/http/route";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

export const GET = route<{ id: string }>(async (request, params) => {
  await requireUser(request);
  return json(await getAlbum(idSchema.parse(params.id)));
});

export const PATCH = route<{ id: string }>(async (request, params) => {
  const user = await requireUser(request);
  const input = updateAlbumSchema.parse(await readJson(request));
  return json(await updateAlbum(idSchema.parse(params.id), input, user));
});

export const DELETE = route<{ id: string }>(async (request, params) => {
  const admin = await requireUser(request);
  const { deletePhotos } = deleteAlbumSchema.parse({
    deletePhotos: new URL(request.url).searchParams.get("deletePhotos") ?? undefined,
  });
  return json(await deleteAlbum(idSchema.parse(params.id), deletePhotos, admin));
});
