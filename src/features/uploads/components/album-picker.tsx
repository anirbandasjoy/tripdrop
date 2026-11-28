"use client";

import { FolderPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlbumFormDialog } from "@/features/albums/components/album-form-dialog";
import { useAlbums } from "@/features/albums/hooks/use-albums";
import { useUploadStore } from "@/features/uploads/store/upload-store";

/** Choose (or create) the destination album before adding photos to the queue. */
export function AlbumPicker() {
  const albums = useAlbums();
  const albumId = useUploadStore((state) => state.albumId);
  const setAlbumId = useUploadStore((state) => state.setAlbumId);
  const [creating, setCreating] = useState(false);
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="min-w-0 flex-1 space-y-1.5">
        <Label htmlFor="album-select">Upload into</Label>
        <Select value={albumId ?? "none"} onValueChange={(value) => setAlbumId(value === "none" ? null : value)}>
          <SelectTrigger id="album-select" className="h-11 w-full">
            <SelectValue placeholder="Choose an album" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No album</SelectItem>
            {albums.data?.map((album) => (
              <SelectItem key={album.id} value={album.id}>
                {album.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button variant="outline" className="h-11" onClick={() => setCreating(true)}>
        <FolderPlus aria-hidden="true" />
        New album
      </Button>
      <AlbumFormDialog open={creating} onOpenChange={setCreating} onSaved={(album) => setAlbumId(album.id)} />
    </div>
  );
}
