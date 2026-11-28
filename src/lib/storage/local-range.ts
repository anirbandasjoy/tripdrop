import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { StorageError, type MediaStream } from "@/lib/storage/types";

/** Serves a local file honouring a single HTTP byte range (development video seeking). */
export async function openRange(file: string, range: string | null): Promise<MediaStream> {
  const info = await stat(file).catch(() => null);
  if (!info) throw new StorageError("Asset not found", false);
  const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null;
  let start = 0;
  let end = info.size - 1;
  if (match && (match[1] || match[2])) {
    if (match[1]) start = Number(match[1]);
    if (match[2]) end = match[1] ? Math.min(Number(match[2]), end) : info.size - 1;
    if (!match[1] && match[2]) start = Math.max(0, info.size - Number(match[2]));
  }
  const partial = Boolean(match) && start <= end;
  const body = Readable.toWeb(createReadStream(file, partial ? { start, end } : {})) as ReadableStream<Uint8Array>;
  return {
    body,
    contentType: null,
    contentLength: partial ? end - start + 1 : info.size,
    status: partial ? 206 : 200,
    contentRange: partial ? `bytes ${start}-${end}/${info.size}` : null,
  };
}
