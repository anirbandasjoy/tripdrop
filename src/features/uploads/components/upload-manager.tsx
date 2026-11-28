"use client";

import { useCallback } from "react";
import { GlobalDropOverlay } from "@/features/uploads/components/global-drop-overlay";
import { UploadPanel } from "@/features/uploads/components/upload-panel/upload-panel";
import { UploadPickers } from "@/features/uploads/components/upload-pickers";
import { useEnqueueUploads } from "@/features/uploads/hooks/use-enqueue-uploads";
import { useLeaveWarning, usePasteUpload } from "@/features/uploads/hooks/use-upload-guards";
import { useUploadRunner } from "@/features/uploads/hooks/use-upload-runner";
import { useUploadTarget } from "@/features/uploads/hooks/use-upload-target";
import type { FileGroup } from "@/features/uploads/lib/collect-files";
import { useUploadConfig } from "@/features/uploads/upload-config";

/** Everything upload-related that must live for the whole session, mounted once in the shell. */
export function UploadManager() {
  const { concurrency, directUpload } = useUploadConfig();
  const target = useUploadTarget();
  const enqueue = useEnqueueUploads();
  useUploadRunner(concurrency, directUpload);
  useLeaveWarning();
  const onGroups = useCallback(
    (groups: FileGroup[]) => void enqueue(groups, target.albumId),
    [enqueue, target.albumId],
  );
  const onPaste = useCallback((files: File[]) => onGroups([{ folderName: null, files }]), [onGroups]);
  usePasteUpload(onPaste);
  return (
    <>
      <UploadPickers onGroups={onGroups} />
      <GlobalDropOverlay targetLabel={target.label} onGroups={onGroups} />
      <UploadPanel />
    </>
  );
}
