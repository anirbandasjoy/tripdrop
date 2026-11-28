"use client";

import { useQuery } from "@tanstack/react-query";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { apiFetch } from "@/lib/http/api-client";

/** Resolves the photo opened via `?photo=` even when it is not in the loaded pages yet. */
export function useOpenPhoto(openId: string | null, loaded: PhotoDto[]) {
  const inList = openId ? loaded.find((photo) => photo.id === openId) : undefined;
  const single = useQuery({
    queryKey: ["photos", "detail", openId],
    queryFn: ({ signal }) => apiFetch<PhotoDto>(`/api/photos/${openId}`, { signal }),
    enabled: Boolean(openId) && !inList,
    retry: false,
  });
  return { photo: inList ?? single.data ?? null, error: single.error };
}
