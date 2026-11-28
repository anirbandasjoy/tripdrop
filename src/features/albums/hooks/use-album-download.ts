"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { downloadAlbumZip } from "@/features/downloads/lib/client-download";
import { prefersDeviceSave } from "@/features/downloads/lib/save-to-device";
import { useSaveStore } from "@/features/downloads/store/save-store";
import { errorMessage } from "@/lib/http/api-client";
import { formatBytes } from "@/lib/utils/format";

/** "Download all": saves straight to the gallery on phones, streams a ZIP on desktop. */
export function useAlbumDownload(album: AlbumDto) {
  const [zipping, setZipping] = useState(false);
  const download = async () => {
    if (prefersDeviceSave()) {
      const filter = { albumId: album.id, expiry: "all" as const, sort: "oldest" as const };
      return useSaveStore.getState().open({ all: true, filter, excludeIds: [] }, album.name);
    }
    setZipping(true);
    try {
      const check = await downloadAlbumZip(album.id);
      toast.success(`Preparing ${check.count} photos (${formatBytes(check.totalBytes)})`, {
        description: "Your browser will save the ZIP file.",
      });
    } catch (error) {
      toast.error(errorMessage(error), { description: "Download could not be completed." });
    } finally {
      setZipping(false);
    }
  };
  return { download, zipping };
}
