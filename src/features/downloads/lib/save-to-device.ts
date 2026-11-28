"use client";

import type { PhotoDto } from "@/features/photos/types/photo-dto";

export const MOBILE_SAVE_MAX_PHOTOS = 60;
export const MOBILE_SAVE_MAX_BYTES = 400 * 1024 * 1024;

export type DeviceSaveMode = "ios-share" | "native-download";

/**
 * How a phone/tablet gets originals into its photo library:
 * - iPhone/iPad: only the share sheet ("Save Image") writes to Photos; downloads go to Files.
 * - Android: a normal download lands in Downloads, which Gallery/Google Photos show automatically
 *   (the Android share sheet has no "save to gallery" target).
 * Desktop returns null and keeps ZIP / direct downloads.
 */
export function deviceSaveMode(): DeviceSaveMode | null {
  if (typeof window === "undefined" || !window.matchMedia("(pointer: coarse)").matches) return null;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return ios ? "ios-share" : "native-download";
}

export const prefersDeviceSave = () => deviceSaveMode() !== null;

/** Hands each original to the browser's download manager, one after another. */
export async function nativeDownloadAll(ids: string[], onEach: (done: number) => void) {
  for (const [index, id] of ids.entries()) {
    const link = document.createElement("a");
    link.href = `/api/downloads/${id}`;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();
    onEach(index + 1);
    await new Promise((resolve) => window.setTimeout(resolve, 700));
  }
}

/** Web Share Level 2: lets iOS/Android save image files straight into Photos/Gallery. */
export function canShareFiles(files: File[]) {
  return typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files });
}

/** Downloads original bytes (never previews) with bounded concurrency and byte-level progress. */
export async function fetchOriginals(
  photos: PhotoDto[],
  onProgress: (loadedBytes: number) => void,
  signal: AbortSignal,
) {
  const files: File[] = new Array(photos.length);
  const loaded = new Array<number>(photos.length).fill(0);
  let next = 0;
  const worker = async () => {
    while (next < photos.length) {
      const index = next++;
      const photo = photos[index];
      const response = await fetch(`/api/downloads/${photo.id}`, { signal, credentials: "same-origin" });
      if (!response.ok || !response.body)
        throw new Error(
          response.status === 410 ? `${photo.filename} has expired` : `Could not download ${photo.filename}`,
        );
      const reader = response.body.getReader();
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value as Uint8Array<ArrayBuffer>);
        loaded[index] += value.byteLength;
        onProgress(loaded.reduce((sum, bytes) => sum + bytes, 0));
      }
      files[index] = new File(chunks, photo.filename, {
        type: photo.mimeType,
        lastModified: Date.parse(photo.uploadedAt),
      });
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, photos.length) }, worker));
  return files;
}

/** Fallback when file sharing is unavailable: one native download per photo, spaced out. */
export async function downloadEach(files: File[]) {
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    await new Promise((resolve) => window.setTimeout(resolve, 400));
  }
}
