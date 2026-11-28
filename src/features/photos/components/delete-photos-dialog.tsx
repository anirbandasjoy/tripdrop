"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { SelectionInput } from "@/features/photos/schemas/gallery-query";

interface DeletePhotosDialogProps {
  pending: SelectionInput | null;
  selectedCount: number;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeletePhotosDialog({ pending, selectedCount, busy, onCancel, onConfirm }: DeletePhotosDialogProps) {
  const single = pending !== null && "ids" in pending && pending.ids.length === 1;
  return (
    <ConfirmDialog
      open={pending !== null}
      onOpenChange={(value) => !value && onCancel()}
      title={single ? "Delete this photo?" : `Delete ${selectedCount} photos?`}
      description="Deleted photos are removed permanently from storage and cannot be recovered."
      confirmLabel="Delete permanently"
      destructive
      pending={busy}
      onConfirm={onConfirm}
    />
  );
}
