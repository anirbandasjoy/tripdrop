"use client";

import { useEffect } from "react";
import { selectActiveCount, useUploadStore } from "@/features/uploads/store/upload-store";

/** Warns before closing or reloading the tab while photos are still uploading. */
export function useLeaveWarning() {
  const active = useUploadStore(selectActiveCount);
  useEffect(() => {
    if (active === 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);
}

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** Ctrl/⌘+V anywhere (outside text fields) uploads copied images. */
export function usePasteUpload(onFiles: (files: File[]) => void) {
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (isEditable(event.target)) return;
      const files = Array.from(event.clipboardData?.files ?? []).filter((file) => file.type.startsWith("image/"));
      if (files.length === 0) return;
      event.preventDefault();
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const rename = (file: File, index: number) => {
        const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1] || "png";
        return new File([file], `pasted-${stamp}-${index + 1}.${extension}`, { type: file.type });
      };
      onFiles(files.map((file, index) => (file.name && file.name !== "image.png" ? file : rename(file, index))));
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [onFiles]);
}
