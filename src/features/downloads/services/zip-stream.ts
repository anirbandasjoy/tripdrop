import { once } from "node:events";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { ZipArchive } from "archiver";
import type { PhotoDoc } from "@/db/types";
import { logger } from "@/lib/logger";
import { createUniqueNamer, sanitizeFilename } from "@/lib/security/filename";
import { getStorage } from "@/lib/storage";

/**
 * Streams originals into a ZIP in STORE mode (no recompression). Entries are fetched one at a
 * time, so memory stays bounded. Any upstream failure destroys the stream, which surfaces as
 * a failed download in the browser instead of a silently truncated archive.
 */
export function createZipStream(photos: PhotoDoc[], signal: AbortSignal, onDone: () => void) {
  const archive = new ZipArchive({ store: true });
  const uniqueName = createUniqueNamer();
  const upstream = new AbortController();
  const abort = () => {
    upstream.abort();
    archive.abort();
  };
  signal.addEventListener("abort", abort, { once: true });
  archive.on("close", onDone);
  archive.on("error", onDone);

  (async () => {
    for (const photo of photos) {
      if (upstream.signal.aborted) return;
      const media = await getStorage(photo.storageProvider).openOriginal(photo, upstream.signal);
      const source = Readable.fromWeb(media.body as NodeReadableStream<Uint8Array>);
      const name = uniqueName(sanitizeFilename(photo.originalFilename, `photo-${photo._id}.${photo.format}`));
      archive.append(source, { name, date: photo.uploadedAt ?? photo.createdAt, store: true });
      await once(archive, "entry");
    }
    await archive.finalize();
  })().catch((error: unknown) => {
    logger.error("ZIP stream failed", { error });
    upstream.abort();
    archive.destroy(error instanceof Error ? error : new Error("ZIP stream failed"));
    onDone();
  });

  return Readable.toWeb(archive) as ReadableStream<Uint8Array>;
}
