"use client";

import type { PhotoDto } from "@/features/photos/types/photo-dto";

const inflight = new Map<string, XMLHttpRequest>();

/** Tracks the active request for an upload so Cancel can abort it (any transport). */
export function trackRequest(id: string, xhr: XMLHttpRequest | null) {
  if (xhr) inflight.set(id, xhr);
  else inflight.delete(id);
}

export class UploadRequestError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
    readonly cancelled = false,
  ) {
    super(message);
  }
}

/**
 * Sends one file as the raw request body (streamed by the browser, never base64 or
 * re-encoded) and reports progress. XHR is used because fetch has no upload progress.
 */
export function uploadViaServer(id: string, file: File, albumId: string | null, onProgress: (ratio: number) => void) {
  return new Promise<PhotoDto>((resolve, reject) => {
    const params = new URLSearchParams({ filename: file.name });
    if (albumId) params.set("albumId", albumId);
    const xhr = new XMLHttpRequest();
    inflight.set(id, xhr);
    xhr.open("POST", `/api/uploads?${params.toString()}`);
    xhr.responseType = "json";
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    const finish = () => inflight.delete(id);
    xhr.onload = () => {
      finish();
      const body = xhr.response as (PhotoDto & { error?: { message?: string } }) | null;
      if (xhr.status === 201 && body) return resolve(body);
      // Full reload on purpose: discards all in-memory private state after session expiry.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (xhr.status === 401) window.location.assign("/login?expired=1");
      const retryable = xhr.status >= 500 || xhr.status === 429 || xhr.status === 409;
      reject(new UploadRequestError(body?.error?.message ?? "Upload failed. Tap to retry.", retryable));
    };
    xhr.onerror = () => {
      finish();
      reject(new UploadRequestError("Upload interrupted. Tap to retry.", true));
    };
    xhr.onabort = () => {
      finish();
      reject(new UploadRequestError("Upload cancelled", true, true));
    };
    xhr.send(file);
  });
}

export function abortUpload(id: string) {
  inflight.get(id)?.abort();
}

export function abortAllUploads() {
  for (const xhr of inflight.values()) xhr.abort();
  inflight.clear();
}
