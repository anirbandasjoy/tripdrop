import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import { AppError } from "@/lib/errors/app-error";

/** Reads at least `bytes` from the start of a web stream without consuming the remainder. */
export async function readHead(reader: ReadableStreamDefaultReader<Uint8Array>, bytes: number) {
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < bytes) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.byteLength;
  }
  return Buffer.concat(chunks);
}

export interface MeteredUpload {
  stream: Readable;
  /** Final byte count and SHA-256 once the stream has been fully consumed. */
  result: () => { bytes: number; checksum: string };
  /** The limit/validation error raised while streaming, if any. */
  failure: () => AppError | null;
}

/**
 * Re-assembles head + remaining body into one Node stream, hashing every byte and aborting
 * as soon as the configured size limit is exceeded. Nothing is buffered beyond one chunk.
 */
export function meterUpload(
  head: Buffer,
  reader: ReadableStreamDefaultReader<Uint8Array>,
  maxBytes: number,
): MeteredUpload {
  const hash = createHash("sha256");
  let bytes = 0;
  let failure: AppError | null = null;
  const take = (chunk: Uint8Array) => {
    bytes += chunk.byteLength;
    if (bytes > maxBytes) {
      failure = new AppError(
        "PAYLOAD_TOO_LARGE",
        `Photos must be ${Math.round(maxBytes / 1024 / 1024)} MB or smaller.`,
      );
      throw failure;
    }
    hash.update(chunk);
    return chunk;
  };
  async function* chunks() {
    if (head.byteLength) yield take(head);
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        yield take(value);
      }
    } finally {
      reader.releaseLock();
    }
  }
  let digest: string | null = null;
  return {
    stream: Readable.from(chunks(), { objectMode: false }),
    result: () => {
      digest ??= hash.digest("hex");
      return { bytes, checksum: digest };
    },
    failure: () => failure,
  };
}
