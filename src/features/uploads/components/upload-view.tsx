"use client";

import { useEffect } from "react";
import { AlbumPicker } from "@/features/uploads/components/album-picker";
import { DropZone } from "@/features/uploads/components/drop-zone";
import { useUploadTarget } from "@/features/uploads/hooks/use-upload-target";
import { useUploadStore } from "@/features/uploads/store/upload-store";

export function UploadView({ initialAlbumId }: { initialAlbumId: string | null }) {
  const target = useUploadTarget();
  useEffect(() => {
    if (initialAlbumId) useUploadStore.getState().setAlbumId(initialAlbumId);
  }, [initialAlbumId]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <AlbumPicker />
      <DropZone targetLabel={target.label} />
      <p className="text-muted-foreground text-center text-xs">
        Uploads continue while you browse — track them in the upload tray. Each photo is deleted automatically 7 days
        after upload.
      </p>
    </div>
  );
}
