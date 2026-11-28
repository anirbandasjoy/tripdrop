import { selectionSchema } from "@/features/photos/schemas/gallery-query";
import { resolveSelection, toPhotoDtos } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { readJson, route } from "@/lib/http/route";

export const dynamic = "force-dynamic";

/** Expands a selection (ids or "all matching filter") into photo metadata, e.g. for save-to-gallery on phones. */
export const POST = route(async (request) => {
  const user = await requireUser(request);
  const selection = selectionSchema.parse(await readJson(request));
  const items = await toPhotoDtos(await resolveSelection(selection, user.userId));
  return json({ items, totalBytes: items.reduce((sum, item) => sum + item.sizeBytes, 0) });
});
