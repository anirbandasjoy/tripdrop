import { selectionSchema } from "@/features/photos/schemas/gallery-query";
import { deletePhotos } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { clientKey, readJson, route } from "@/lib/http/route";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

export const POST = route(async (request) => {
  const admin = await requireUser(request);
  enforceRateLimit(`bulk-delete:${clientKey(request)}`, 30, 60_000);
  const selection = selectionSchema.parse(await readJson(request));
  return json(await deletePhotos(selection, admin));
});
