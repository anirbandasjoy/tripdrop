"use client";

import { toast } from "sonner";
import { downloadOriginal } from "@/features/downloads/lib/client-download";
import { deviceSaveMode } from "@/features/downloads/lib/save-to-device";
import { useSaveStore } from "@/features/downloads/store/save-store";

/** One photo/video: Photos via share sheet on iPhone, Gallery via native download on Android. */
export function saveSinglePhoto(photo: { id: string; filename: string }) {
  const mode = deviceSaveMode();
  if (mode === "ios-share") return useSaveStore.getState().open({ ids: [photo.id] }, photo.filename);
  downloadOriginal(photo.id);
  if (mode === "native-download") {
    toast.success("Saving to your phone", { description: "Find it in Gallery or Google Photos → Download." });
  } else {
    toast("Original download started", { description: "Check your browser's downloads." });
  }
}
