"use client";

import { Camera, FolderPlus, FolderUp, ImagePlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactElement } from "react";
import { ActionMenu, type ActionItem } from "@/components/shared/action-menu";
import { useIsMobile } from "@/components/shared/use-is-mobile";
import { AlbumFormDialog } from "@/features/albums/components/album-form-dialog";
import { openPicker } from "@/features/uploads/lib/picker-registry";

/** Drive-style "+ New" menu: photos, folder (becomes an album), camera, or a new album. */
export function NewMenu({ trigger, side = "bottom" }: { trigger: ReactElement; side?: "top" | "bottom" | "right" }) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [creating, setCreating] = useState(false);
  const items: ActionItem[] = [
    {
      label: "Upload photos",
      icon: ImagePlus,
      onSelect: () => openPicker("files"),
      description: "Choose from your library",
    },
    {
      label: "Upload folder",
      icon: FolderUp,
      onSelect: () => openPicker("folder"),
      description: "Creates an album with the folder's name",
    },
    ...(isMobile ? [{ label: "Take photo", icon: Camera, onSelect: () => openPicker("camera") }] : []),
    { label: "New album", icon: FolderPlus, onSelect: () => setCreating(true), separatorBefore: true },
  ];
  return (
    <>
      <ActionMenu title="Create new" trigger={trigger} items={items} align="start" side={side} />
      <AlbumFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(album) => router.push(`/albums/${album.id}`)}
      />
    </>
  );
}
