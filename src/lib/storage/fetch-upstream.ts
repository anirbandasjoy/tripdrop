import { StorageError, type MediaStream } from "@/lib/storage/types";

const ALLOWED_HOSTS = new Set(["api.cloudinary.com", "res.cloudinary.com"]);

interface UpstreamOptions {
  accept?: string | null;
  range?: string | null;
  signal?: AbortSignal;
}

/**
 * Fetches a URL that the server itself generated. Rejects any host outside the Cloudinary
 * allow-list so user input can never steer server-side requests (SSRF protection).
 */
export async function fetchUpstream(url: string, options: UpstreamOptions = {}): Promise<MediaStream> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname)) {
    throw new StorageError("Refusing to fetch an untrusted media host", false);
  }
  const headers: Record<string, string> = {};
  if (options.accept) headers.accept = options.accept;
  if (options.range && /^bytes=\d*-\d*$/.test(options.range)) headers.range = options.range;
  const response = await fetch(parsed, { signal: options.signal, redirect: "error", headers, cache: "no-store" });
  if (!response.ok || !response.body) {
    const retryable =
      response.status === 420 || response.status === 423 || response.status === 429 || response.status >= 500;
    throw new StorageError(`Media provider responded with ${response.status}`, retryable);
  }
  const length = response.headers.get("content-length");
  return {
    body: response.body,
    contentType: response.headers.get("content-type"),
    contentLength: length ? Number(length) : null,
    status: response.status,
    contentRange: response.headers.get("content-range"),
  };
}
