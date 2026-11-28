import { getEnv } from "@/env";
import { getAlbum } from "@/features/albums/services/album-service";
import { downloadZip } from "@/features/downloads/services/download-service";
import { findActivePhotosInAlbum } from "@/features/photos/repositories/photo-repository";
import { requireUser } from "@/lib/auth/session";
import { route } from "@/lib/http/route";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export const GET = route<{ id: string }>(async (request, params) => {
  const admin = await requireUser(request);
  const album = await getAlbum(idSchema.parse(params.id));
  const photos = await findActivePhotosInAlbum(album.id, getEnv().MAX_ZIP_PHOTOS + 1);
  return downloadZip(photos, album.name, request, admin.userId);
});
