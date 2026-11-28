"use client";

import { usePathname } from "next/navigation";
import { useAlbums } from "@/features/albums/hooks/use-albums";
import { useUploadStore } from "@/features/uploads/store/upload-store";

const ALBUM_PATH = /^\/albums\/([0-9a-f-]{36})(?:\/|$)/i;

/** Where new uploads go: the album being viewed, the album chosen on /upload, or "All photos". */
export function useUploadTarget() {
  const pathname = usePathname();
  const chosen = useUploadStore((state) => state.albumId);
  const albums = useAlbums();
  const fromPath = ALBUM_PATH.exec(pathname)?.[1] ?? null;
  const albumId = fromPath ?? (pathname.startsWith("/upload") ? chosen : null);
  const albumName = albumId ? (albums.data?.find((album) => album.id === albumId)?.name ?? "this album") : null;
  return { albumId, label: albumName ?? "All photos" };
}
