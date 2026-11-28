"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { downloadSelectionZip } from "@/features/downloads/lib/client-download";
import { prefersDeviceSave } from "@/features/downloads/lib/save-to-device";
import { useSaveStore } from "@/features/downloads/store/save-store";
import { deleteSelection } from "@/features/photos/lib/photo-api";
import type { SelectionInput } from "@/features/photos/schemas/gallery-query";
import { errorMessage } from "@/lib/http/api-client";
import { formatBytes } from "@/lib/utils/format";

/** Delete and ZIP-download actions shared by the gallery, album view and lightbox. */
export function usePhotoActions() {
  const queryClient = useQueryClient();
  const [zipPending, setZipPending] = useState(false);

  const remove = useMutation({
    mutationFn: deleteSelection,
    onSuccess: ({ deleted, skipped }) => {
      toast.success(`${deleted} photo${deleted === 1 ? "" : "s"} deleted`, {
        description: skipped ? `${skipped} skipped — you can only delete photos you uploaded.` : undefined,
      });
      void queryClient.invalidateQueries({ queryKey: ["photos"] });
      void queryClient.invalidateQueries({ queryKey: ["albums"] });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  /** Phones: save straight to the gallery. Desktop: streamed ZIP. */
  const downloadZip = async (selection: SelectionInput, label = "Selected photos") => {
    if (prefersDeviceSave()) return useSaveStore.getState().open(selection, label);
    setZipPending(true);
    try {
      const check = await downloadSelectionZip(selection);
      toast.success(
        `Preparing ${check.count} photo${check.count === 1 ? "" : "s"} (${formatBytes(check.totalBytes)})`,
        {
          description: "Your browser will save the ZIP file. On iPhone, find it in the Files app › Downloads.",
        },
      );
    } catch (error) {
      toast.error(errorMessage(error), { description: "Download could not be completed." });
    } finally {
      setZipPending(false);
    }
  };

  return { remove, downloadZip, zipPending };
}
