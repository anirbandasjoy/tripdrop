"use client";

import { Loader2 } from "lucide-react";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAlbumForm } from "@/features/albums/hooks/use-album-form";
import type { AlbumDto } from "@/features/albums/types/album-dto";

interface AlbumFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  album?: AlbumDto;
  onSaved?: (album: AlbumDto) => void;
}

/** Create or rename/edit an album (bottom drawer on mobile, side sheet on desktop). */
export function AlbumFormDialog({ open, onOpenChange, album, onSaved }: AlbumFormDialogProps) {
  const { form, onSubmit } = useAlbumForm({ open, album, onSaved, onClose: () => onOpenChange(false) });
  const { errors, isSubmitting } = form.formState;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={album ? "Edit album" : "New album"}
      description={album ? "Rename the album or update its description." : "Group photos from one trip or event."}
      onSubmit={onSubmit}
      className="space-y-4 py-4"
      footer={
        <>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            {album ? "Save changes" : "Create album"}
          </Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </>
      }
    >
      <div className="space-y-1.5">
        <Label htmlFor="album-name">Name</Label>
        <Input
          id="album-name"
          placeholder="Cox's Bazar Tour"
          className="h-11 text-base md:text-sm"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          {...form.register("name")}
        />
        {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="album-description">
          Description <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="album-description"
          rows={3}
          className="text-base md:text-sm"
          aria-invalid={Boolean(errors.description)}
          {...form.register("description")}
        />
        {errors.description && <p className="text-destructive text-xs">{errors.description.message}</p>}
      </div>
    </ResponsivePanel>
  );
}
