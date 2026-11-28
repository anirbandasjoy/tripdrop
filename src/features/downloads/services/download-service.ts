import type { PhotoDoc } from "@/db/types";
import { getEnv } from "@/env";
import { recordAudit } from "@/features/audit/audit-service";
import { acquireZipSlot } from "@/features/downloads/services/zip-limiter";
import { createZipStream } from "@/features/downloads/services/zip-stream";
import { getAccessiblePhoto } from "@/features/photos/services/photo-service";
import { AppError } from "@/lib/errors/app-error";
import { contentDisposition, sanitizeFilename } from "@/lib/security/filename";
import { json, PRIVATE_NO_STORE } from "@/lib/http/responses";
import { getStorage } from "@/lib/storage";

/** Streams one untransformed original with its sanitized original filename. */
export async function downloadOriginal(photoId: string, signal: AbortSignal) {
  const photo = await getAccessiblePhoto(photoId);
  const media = await getStorage(photo.storageProvider).openOriginal(photo, signal);
  const headers = new Headers({
    "Content-Type": photo.mimeType,
    "Content-Disposition": contentDisposition(sanitizeFilename(photo.originalFilename)),
    "Cache-Control": PRIVATE_NO_STORE,
    "X-Content-Type-Options": "nosniff",
  });
  if (media.contentLength) headers.set("Content-Length", String(media.contentLength));
  return new Response(media.body, { headers });
}

/** Validates archive limits, then streams a STORE-mode ZIP of the given photos. */
export function downloadZip(photos: PhotoDoc[], archiveName: string, request: Request, actorId: string) {
  const env = getEnv();
  if (photos.length === 0) throw new AppError("NOT_FOUND", "There are no available photos to download.");
  if (photos.length > env.MAX_ZIP_PHOTOS) {
    throw new AppError("PAYLOAD_TOO_LARGE", `Archives are limited to ${env.MAX_ZIP_PHOTOS} photos.`);
  }
  const totalBytes = photos.reduce((sum, photo) => sum + photo.sizeBytes, 0);
  if (totalBytes > env.MAX_ZIP_SIZE_MB * 1024 * 1024) {
    throw new AppError("PAYLOAD_TOO_LARGE", `Archives are limited to ${env.MAX_ZIP_SIZE_MB} MB.`);
  }
  if (new URL(request.url).searchParams.get("dryRun") === "1") {
    return json({ count: photos.length, totalBytes });
  }
  const release = acquireZipSlot(env.MAX_CONCURRENT_ZIPS);
  const body = createZipStream(photos, request.signal, release);
  void recordAudit({ action: "download.zip", actorId, meta: { count: photos.length } });
  return new Response(body, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": contentDisposition(`${sanitizeFilename(archiveName, "tripdrop")}.zip`),
      "Cache-Control": PRIVATE_NO_STORE,
      "X-Accel-Buffering": "no",
    },
  });
}
