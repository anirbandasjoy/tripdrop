import { deletePhotos, getAccessiblePhoto, toPhotoDtos } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { route } from "@/lib/http/route";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

export const GET = route<{ id: string }>(async (request, params) => {
  await requireUser(request);
  const photo = await getAccessiblePhoto(idSchema.parse(params.id));
  const [dto] = await toPhotoDtos([photo]);
  return json(dto);
});

export const DELETE = route<{ id: string }>(async (request, params) => {
  const admin = await requireUser(request);
  const id = idSchema.parse(params.id);
  await getAccessiblePhoto(id);
  return json(await deletePhotos({ ids: [id] }, admin));
});
