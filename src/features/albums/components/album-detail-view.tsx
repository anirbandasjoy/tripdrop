"use client";

import { ArrowLeft, Download, Loader2, MoreHorizontal, Pencil, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ActionMenu } from "@/components/shared/action-menu";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { AlbumFormDialog } from "@/features/albums/components/album-form-dialog";
import { DeleteAlbumDialog } from "@/features/albums/components/delete-album-dialog";
import { useCurrentUser } from "@/features/auth/current-user";
import { canManageAlbum } from "@/features/auth/permissions";
import { useAlbumDownload } from "@/features/albums/hooks/use-album-download";
import { useAlbum } from "@/features/albums/hooks/use-albums";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { openPicker } from "@/features/uploads/lib/picker-registry";
import { GalleryView } from "@/features/photos/components/gallery-view";
import { formatBytes } from "@/lib/utils/format";

export function AlbumDetailView({ initialAlbum }: { initialAlbum: AlbumDto }) {
  const album = useAlbum(initialAlbum.id, initialAlbum).data ?? initialAlbum;
  const canManage = canManageAlbum(useCurrentUser(), album);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { download, zipping } = useAlbumDownload(album);

  return (
    <>
      <Link
        href="/albums"
        className="text-muted-foreground hover:text-foreground mb-3 inline-flex h-9 items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Albums
      </Link>
      <PageHeader
        title={album.name}
        description={
          <>
            {album.description && <span className="block">{album.description}</span>}
            {album.photoCount} photo{album.photoCount === 1 ? "" : "s"} · {formatBytes(album.sizeBytes)}
          </>
        }
        actions={
          <>
            <Button onClick={() => openPicker("files")}>
              <Upload aria-hidden="true" />
              Upload
            </Button>
            <Button variant="outline" onClick={download} disabled={zipping || album.photoCount === 0}>
              {zipping ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
              <span className="hidden sm:inline">Download all</span>
              <span className="sm:hidden">Save</span>
            </Button>
            {canManage && (
              <ActionMenu
                title={album.name}
                trigger={
                  <Button variant="outline" size="icon" aria-label="More album actions">
                    <MoreHorizontal aria-hidden="true" />
                  </Button>
                }
                items={[
                  { label: "Rename or edit", icon: Pencil, onSelect: () => setEditing(true) },
                  {
                    label: "Delete album",
                    icon: Trash2,
                    onSelect: () => setDeleting(true),
                    destructive: true,
                    separatorBefore: true,
                  },
                ]}
              />
            )}
          </>
        }
      />
      <GalleryView albumId={album.id} uploadHref={`/upload?albumId=${album.id}`} />
      <AlbumFormDialog open={editing} onOpenChange={setEditing} album={album} />
      <DeleteAlbumDialog album={album} open={deleting} onOpenChange={setDeleting} />
    </>
  );
}
