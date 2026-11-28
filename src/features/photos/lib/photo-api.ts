"use client";

import type { GalleryFilter, SelectionInput } from "@/features/photos/schemas/gallery-query";
import type { PhotoPage } from "@/features/photos/types/photo-dto";
import { apiFetch } from "@/lib/http/api-client";

export type ClientFilter = Partial<Omit<GalleryFilter, "from" | "to">> & { from?: string; to?: string };

export function filterToParams(filter: ClientFilter) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && value !== "" && value !== null) params.set(key, String(value));
  }
  return params;
}

export function fetchPhotoPage(filter: ClientFilter, cursor: string | null, signal?: AbortSignal) {
  const params = filterToParams(filter);
  if (cursor) params.set("cursor", cursor);
  return apiFetch<PhotoPage>(`/api/photos?${params.toString()}`, { signal });
}

export function deleteSelection(selection: SelectionInput) {
  return apiFetch<{ deleted: number; skipped: number }>("/api/photos/bulk-delete", {
    method: "POST",
    body: JSON.stringify(selection),
  });
}

export const previewUrl = (id: string, width: 320 | 640 | 1280 | 2048 = 640) => `/api/photos/${id}/preview?w=${width}`;
