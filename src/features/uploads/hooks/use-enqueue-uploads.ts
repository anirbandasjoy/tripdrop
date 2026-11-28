"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { toast } from "sonner";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import type { FileGroup } from "@/features/uploads/lib/collect-files";
import { partitionFiles } from "@/features/uploads/lib/validate-files";
import { isActive, useUploadStore } from "@/features/uploads/store/upload-store";
import { useUploadConfig } from "@/features/uploads/upload-config";
import { apiFetch, errorMessage } from "@/lib/http/api-client";

const createFolderAlbum = (name: string) =>
  apiFetch<AlbumDto>("/api/albums", {
    method: "POST",
    body: JSON.stringify({ name: name.slice(0, 80), description: null }),
  });

/**
 * Single entry point for every way of adding photos (picker, drop, folder, paste, camera).
 * Validates files, turns dropped folders into albums, and queues the rest into the target album.
 */
export function useEnqueueUploads() {
  const limits = useUploadConfig();
  const queryClient = useQueryClient();

  return useCallback(
    async (groups: FileGroup[], targetAlbumId: string | null) => {
      const store = useUploadStore.getState();
      let queued = store.items.filter(isActive).length;
      const rejected: { name: string; reason: string }[] = [];
      for (const group of groups) {
        const { accepted, rejected: skipped } = partitionFiles(group.files, limits, queued);
        rejected.push(...skipped);
        if (accepted.length === 0) continue;
        let albumId = targetAlbumId;
        if (group.folderName) {
          try {
            const album = await createFolderAlbum(group.folderName);
            albumId = album.id;
            toast.success(`Album “${album.name}” created from folder`);
          } catch (error) {
            toast.error(`Could not create an album for “${group.folderName}”`, { description: errorMessage(error) });
            continue;
          }
        }
        store.enqueue(accepted, albumId);
        queued += accepted.length;
      }
      if (groups.some((group) => group.folderName)) void queryClient.invalidateQueries({ queryKey: ["albums"] });
      if (rejected.length) {
        toast.error(`${rejected.length} file${rejected.length === 1 ? "" : "s"} skipped`, {
          description: rejected
            .slice(0, 3)
            .map((file) => `${file.name}: ${file.reason}`)
            .join("\n"),
        });
      }
    },
    [limits, queryClient],
  );
}
