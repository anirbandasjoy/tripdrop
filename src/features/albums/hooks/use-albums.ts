"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { apiFetch } from "@/lib/http/api-client";

export interface AlbumFormValues {
  name: string;
  description?: string | null;
}

export function useAlbums(search = "") {
  return useQuery({
    queryKey: ["albums", "list", search],
    queryFn: ({ signal }) =>
      apiFetch<AlbumDto[]>(`/api/albums${search ? `?q=${encodeURIComponent(search)}` : ""}`, { signal }),
  });
}

export function useAlbum(id: string, initialData?: AlbumDto) {
  return useQuery({
    queryKey: ["albums", "detail", id],
    queryFn: ({ signal }) => apiFetch<AlbumDto>(`/api/albums/${id}`, { signal }),
    initialData,
  });
}

export function useAlbumMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["albums"] });
  const create = useMutation({
    mutationFn: (values: AlbumFormValues) =>
      apiFetch<AlbumDto>("/api/albums", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, ...values }: AlbumFormValues & { id: string; coverPhotoId?: string | null }) =>
      apiFetch<AlbumDto>(`/api/albums/${id}`, { method: "PATCH", body: JSON.stringify(values) }),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: ({ id, deletePhotos }: { id: string; deletePhotos: boolean }) =>
      apiFetch<{ photosDeleted: number }>(`/api/albums/${id}?deletePhotos=${deletePhotos}`, { method: "DELETE" }),
    onSuccess: () => {
      void invalidate();
      void queryClient.invalidateQueries({ queryKey: ["photos"] });
    },
  });
  return { create, update, remove };
}
