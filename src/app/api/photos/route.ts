import { galleryQuerySchema, searchParamsToObject } from "@/features/photos/schemas/gallery-query";
import { listPhotos } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { route } from "@/lib/http/route";

export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  const user = await requireUser(request);
  const query = galleryQuerySchema.parse(searchParamsToObject(new URL(request.url).searchParams));
  return json(await listPhotos(query, user.userId));
});
