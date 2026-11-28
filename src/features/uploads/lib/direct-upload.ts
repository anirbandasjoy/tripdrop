"use client";

import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { friendlyCloudinaryError, readDuration } from "@/features/uploads/lib/cloudinary-response";
import { trackRequest, UploadRequestError } from "@/features/uploads/lib/upload-request";
import { ApiError, apiFetch } from "@/lib/http/api-client";

interface Ticket {
  photoId: string;
  url: string;
  fields: Record<string, string>;
  chunkSize: number;
}

function postChunk(
  id: string,
  ticket: Ticket,
  blob: Blob,
  filename: string,
  headers: Record<string, string>,
  onProgress: (loaded: number) => void,
) {
  return new Promise<number | null>((resolve, reject) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(ticket.fields)) form.append(key, value);
    form.append("file", blob, filename);
    const xhr = new XMLHttpRequest();
    trackRequest(id, xhr);
    xhr.open("POST", ticket.url);
    for (const [key, value] of Object.entries(headers)) xhr.setRequestHeader(key, value);
    xhr.upload.onprogress = (event) => onProgress(event.loaded);
    xhr.onload = () => {
      trackRequest(id, null);
      if (xhr.status >= 200 && xhr.status < 300) return resolve(readDuration(xhr.responseText));
      const message = (() => {
        try {
          return (JSON.parse(xhr.responseText) as { error?: { message?: string } }).error?.message;
        } catch {
          return undefined;
        }
      })();
      const retryable = xhr.status >= 500 || xhr.status === 420 || xhr.status === 429;
      reject(new UploadRequestError(friendlyCloudinaryError(xhr.status, message), retryable));
    };
    xhr.onerror = () => (
      trackRequest(id, null),
      reject(new UploadRequestError("Upload interrupted. Tap to retry.", true))
    );
    xhr.onabort = () => (trackRequest(id, null), reject(new UploadRequestError("Upload cancelled", true, true)));
    xhr.send(form);
  });
}

/**
 * Browser → Cloudinary upload: sign (our API) → send bytes straight to Cloudinary (chunked for
 * large videos) → complete (our API verifies what was stored and activates it).
 */
export async function uploadDirect(
  id: string,
  file: File,
  albumId: string | null,
  onProgress: (ratio: number) => void,
) {
  let ticket: Ticket;
  try {
    ticket = await apiFetch<Ticket>("/api/uploads/direct", {
      method: "POST",
      body: JSON.stringify({ filename: file.name, size: file.size, albumId }),
    });
  } catch (error) {
    const retryable = !(error instanceof ApiError) || error.status >= 500 || error.status === 429;
    throw new UploadRequestError(error instanceof Error ? error.message : "Upload failed.", retryable);
  }
  const uploadId = crypto.randomUUID();
  let duration: number | null = null;
  const chunked = file.size > ticket.chunkSize;
  for (let start = 0; start < file.size; start += ticket.chunkSize) {
    const end = Math.min(start + ticket.chunkSize, file.size);
    const headers: Record<string, string> = chunked
      ? { "X-Unique-Upload-Id": uploadId, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` }
      : {};
    duration = await postChunk(id, ticket, file.slice(start, end), file.name, headers, (loaded) =>
      onProgress(Math.min(0.99, (start + loaded) / file.size)),
    );
  }
  try {
    return await apiFetch<PhotoDto>(`/api/uploads/direct/${ticket.photoId}/complete`, {
      method: "POST",
      body: JSON.stringify({ durationSec: duration }),
    });
  } catch (error) {
    throw new UploadRequestError(
      error instanceof Error ? error.message : "Upload could not be verified.",
      error instanceof ApiError && error.status >= 500,
    );
  }
}
