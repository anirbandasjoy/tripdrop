import { albumListQuerySchema, createAlbumSchema } from "@/features/albums/schemas/album-schemas";
import { listAlbums } from "@/features/albums/services/album-service";
import { createAlbum } from "@/features/albums/services/album-mutations";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { readJson, route } from "@/lib/http/route";

export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  await requireUser(request);
  const query = albumListQuerySchema.parse({ q: new URL(request.url).searchParams.get("q") || undefined });
  return json(await listAlbums(query.q));
});

export const POST = route(async (request) => {
  const admin = await requireUser(request);
  const input = createAlbumSchema.parse(await readJson(request));
  return json(await createAlbum(input, admin.userId), { status: 201 });
});
