"use client";

import { CheckCircle2, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UploadThumb } from "@/features/uploads/components/upload-panel/upload-thumb";
import { ProgressRing } from "@/features/uploads/components/progress-ring";
import { abortUpload } from "@/features/uploads/lib/upload-request";
import { useUploadStore, type UploadItem } from "@/features/uploads/store/upload-store";
import { formatBytes } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

function statusText(item: UploadItem) {
  if (item.status === "queued") return "Waiting…";
  if (item.status === "uploading")
    return `${formatBytes(item.file.size * item.progress)} of ${formatBytes(item.file.size)}`;
  if (item.status === "done") return `Uploaded · ${formatBytes(item.file.size)}`;
  if (item.status === "cancelled") return "Cancelled";
  return item.error ?? "Upload failed";
}

/** One file in the upload tray. Finished photos open straight in the gallery viewer. */
export function UploadRow({ item }: { item: UploadItem }) {
  const { remove, retry } = useUploadStore.getState();
  const failed = item.status === "failed" || item.status === "cancelled";
  const content = (
    <>
      <UploadThumb src={item.previewUrl} dimmed={failed} video={item.file.type.startsWith("video/")} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{item.file.name}</span>
        <span className={cn("block truncate text-xs", failed ? "text-destructive" : "text-muted-foreground")}>
          {statusText(item)}
        </span>
      </span>
    </>
  );
  return (
    <li className="group hover:bg-muted/60 flex items-center gap-3 px-4 py-2">
      {item.status === "done" && item.photoId ? (
        <Link
          href={`/gallery?photo=${item.photoId}`}
          className="flex min-w-0 flex-1 items-center gap-3"
          aria-label={`Open ${item.file.name}`}
        >
          {content}
        </Link>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-3">{content}</span>
      )}
      <span className="flex size-11 shrink-0 items-center justify-center">
        {item.status === "done" && <CheckCircle2 className="text-primary size-6" aria-label="Uploaded" />}
        {item.status === "uploading" && (
          <>
            <span className="group-hover:hidden pointer-coarse:hidden">
              <ProgressRing value={item.progress} label={`${item.file.name} upload progress`} />
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="hidden rounded-full group-hover:flex pointer-coarse:flex"
              onClick={() => abortUpload(item.id)}
              aria-label={`Cancel ${item.file.name}`}
            >
              <X aria-hidden="true" />
            </Button>
          </>
        )}
        {item.status === "queued" && (
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => remove(item.id)}
            aria-label={`Remove ${item.file.name}`}
          >
            <X aria-hidden="true" />
          </Button>
        )}
        {failed && (item.retryable || item.status === "cancelled") && (
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => retry(item.id)}
            aria-label={`Retry ${item.file.name}`}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
        )}
      </span>
    </li>
  );
}
