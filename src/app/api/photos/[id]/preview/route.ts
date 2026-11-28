import { z } from "zod";
import { PREVIEW_WIDTHS } from "@/config/app";
import { getAccessiblePhoto } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { PRIVATE_NO_STORE } from "@/lib/http/responses";
import { route } from "@/lib/http/route";
import { getStorage } from "@/lib/storage";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

const widthSchema = z.coerce
  .number()
  .int()
  .refine((value) => (PREVIEW_WIDTHS as readonly number[]).includes(value), "Unsupported preview width")
  .default(640);

/** Authorized preview proxy: Cloudinary URLs are signed server-side and never reach the client. */
export const GET = route<{ id: string }>(async (request, params) => {
  await requireUser(request);
  const photo = await getAccessiblePhoto(idSchema.parse(params.id));
  const width = widthSchema.parse(new URL(request.url).searchParams.get("w") ?? undefined);
  const media = await getStorage(photo.storageProvider).openPreview(
    photo,
    width,
    request.headers.get("accept"),
    request.signal,
  );
  return new Response(media.body, {
    headers: {
      "Content-Type": media.contentType ?? photo.mimeType,
      "Cache-Control": PRIVATE_NO_STORE,
      "X-Content-Type-Options": "nosniff",
      Vary: "Accept, Cookie",
    },
  });
});
