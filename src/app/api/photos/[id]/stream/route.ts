import { getAccessiblePhoto } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { PRIVATE_NO_STORE } from "@/lib/http/responses";
import { route } from "@/lib/http/route";
import { getStorage } from "@/lib/storage";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Authorized, seekable video playback (HTTP Range). Cloudinary renditions never reach the client. */
export const GET = route<{ id: string }>(async (request, params) => {
  await requireUser(request);
  const photo = await getAccessiblePhoto(idSchema.parse(params.id));
  if (photo.resourceType !== "video") throw new AppError("NOT_FOUND", "This item is not a video");
  const media = await getStorage(photo.storageProvider).openPlayback(
    photo,
    request.headers.get("range"),
    request.signal,
  );
  const headers = new Headers({
    "Content-Type": photo.storageProvider === "cloudinary" ? (media.contentType ?? "video/mp4") : photo.mimeType,
    "Cache-Control": PRIVATE_NO_STORE,
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
  });
  if (media.contentLength) headers.set("Content-Length", String(media.contentLength));
  if (media.contentRange) headers.set("Content-Range", media.contentRange);
  return new Response(media.body, { status: media.status ?? 200, headers });
});
