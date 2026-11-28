"use client";

import type { ChangeEvent } from "react";
import { groupPickedFolder, type FileGroup } from "@/features/uploads/lib/collect-files";
import { registerPicker } from "@/features/uploads/lib/picker-registry";
import { acceptAttribute } from "@/features/uploads/lib/validate-files";
import { useUploadConfig } from "@/features/uploads/upload-config";

interface UploadPickersProps {
  onGroups: (groups: FileGroup[]) => void;
}

/** Native pickers: photo library (multi-select), whole folders, and the camera. */
export function UploadPickers({ onGroups }: UploadPickersProps) {
  const { allowHeic } = useUploadConfig();
  const take = (folder: boolean) => (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    onGroups(folder ? groupPickedFolder(files) : [{ folderName: null, files }]);
  };
  const hidden = { className: "sr-only", tabIndex: -1, "aria-hidden": true } as const;
  return (
    <>
      <input
        ref={(node) => registerPicker("files", node)}
        type="file"
        multiple
        accept={acceptAttribute(allowHeic)}
        onChange={take(false)}
        {...hidden}
      />
      <input
        ref={(node) => {
          node?.setAttribute("webkitdirectory", "");
          registerPicker("folder", node);
        }}
        type="file"
        multiple
        onChange={take(true)}
        {...hidden}
      />
      <input
        ref={(node) => registerPicker("camera", node)}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={take(false)}
        {...hidden}
      />
    </>
  );
}
