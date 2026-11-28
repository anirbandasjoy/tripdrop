"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useCurrentUser } from "@/features/auth/current-user";
import { canDeleteAlbumPhotos } from "@/features/auth/permissions";
import { useAlbumMutations } from "@/features/albums/hooks/use-albums";
import type { AlbumDto } from "@/features/albums/types/album-dto";
import { errorMessage } from "@/lib/http/api-client";
import { cn } from "@/lib/utils";

interface DeleteAlbumDialogProps {
  album: AlbumDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Makes the fate of the album's photos an explicit choice. */
export function DeleteAlbumDialog({ album, open, onOpenChange }: DeleteAlbumDialogProps) {
  const router = useRouter();
  const { remove } = useAlbumMutations();
  const [deletePhotos, setDeletePhotos] = useState(false);
  const canDeletePhotos = canDeleteAlbumPhotos(useCurrentUser());
  const options = [
    { value: false, title: "Keep the photos", text: "Photos move to “Not in an album” and still expire on schedule." },
    {
      value: true,
      title: `Also delete ${album.photoCount} photo${album.photoCount === 1 ? "" : "s"}`,
      text: "Photos are permanently removed from storage. This cannot be undone.",
    },
  ];
  const confirm = () =>
    remove.mutate(
      { id: album.id, deletePhotos },
      {
        onSuccess: ({ photosDeleted }) => {
          toast.success(photosDeleted ? `Album and ${photosDeleted} photos deleted` : "Album deleted, photos kept");
          onOpenChange(false);
          router.replace("/albums");
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete “${album.name}”?`}
      description="Choose what should happen to the photos in this album."
      confirmLabel={deletePhotos ? "Delete album and photos" : "Delete album"}
      destructive
      pending={remove.isPending}
      onConfirm={confirm}
    >
      {canDeletePhotos ? (
        <fieldset className="space-y-2">
          <legend className="sr-only">Photos in this album</legend>
          {options.map((option) => (
            <label
              key={String(option.value)}
              className={cn(
                "flex cursor-pointer gap-3 rounded-lg border p-3 text-sm",
                deletePhotos === option.value && "border-primary bg-accent/60",
              )}
            >
              <input
                type="radio"
                name="album-photos"
                className="mt-0.5 accent-[var(--primary)]"
                checked={deletePhotos === option.value}
                onChange={() => setDeletePhotos(option.value)}
              />
              <span>
                <span className="block font-medium">{option.title}</span>
                <span className="text-muted-foreground">{option.text}</span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : (
        <p className="text-muted-foreground py-2 text-sm">
          The photos stay in the gallery under “Not in an album” and still expire on schedule.
        </p>
      )}
    </ConfirmDialog>
  );
}
