"use client";

import { Download, Expand, Info, Shrink, Trash2, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { RefObject } from "react";
import { useBrowserValue, useIsClient } from "@/components/shared/use-client-state";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadOriginal } from "@/features/downloads/lib/client-download";
import { prefersDeviceSave } from "@/features/downloads/lib/save-to-device";
import { useSaveStore } from "@/features/downloads/store/save-store";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { expiryInfo } from "@/lib/utils/format";

interface ToolbarProps {
  photo: PhotoDto;
  position: string | null;
  rootRef: RefObject<HTMLDivElement | null>;
  showDetails: boolean;
  onToggleDetails: () => void;
  onDelete: () => void;
  canDelete: boolean;
}

const iconButton = "rounded-full text-white hover:bg-white/15 hover:text-white";

export function LightboxToolbar(props: ToolbarProps) {
  const { photo, position, rootRef, showDetails, onToggleDetails, onDelete, canDelete } = props;
  const isClient = useIsClient();
  const canFullscreen = isClient && document.fullscreenEnabled;
  const fullscreen = useBrowserValue(
    (onChange) => {
      document.addEventListener("fullscreenchange", onChange);
      return () => document.removeEventListener("fullscreenchange", onChange);
    },
    () => Boolean(document.fullscreenElement),
    false,
  );
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen().catch(() => undefined);
  };
  const download = () => {
    if (prefersDeviceSave()) return useSaveStore.getState().open({ ids: [photo.id] }, photo.filename);
    downloadOriginal(photo.id);
    toast("Original download started", { description: "Check your browser's downloads." });
  };
  const expiry = expiryInfo(photo.expiresAt);

  return (
    <div className="pt-safe flex items-center gap-1 bg-gradient-to-b from-black/70 to-transparent px-2 pb-2">
      <DialogPrimitive.Close asChild>
        <Button variant="ghost" size="icon-lg" className={iconButton} aria-label="Close viewer">
          <X className="size-5" aria-hidden="true" />
        </Button>
      </DialogPrimitive.Close>
      <div className="min-w-0 flex-1 px-1">
        <p className="truncate text-sm font-medium">{photo.filename}</p>
        <p className={expiry.soon ? "text-warning text-xs" : "text-xs text-white/60"}>
          {position && `${position} · `}
          {expiry.label}
        </p>
      </div>
      <Button variant="ghost" size="icon-lg" className={iconButton} onClick={download} aria-label="Download original">
        <Download className="size-5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        className={iconButton}
        onClick={onToggleDetails}
        aria-pressed={showDetails}
        aria-label="Photo details"
      >
        <Info className="size-5" aria-hidden="true" />
      </Button>
      {canFullscreen && (
        <Button
          variant="ghost"
          size="icon-lg"
          className={`${iconButton} hidden sm:flex`}
          onClick={toggleFullscreen}
          aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
        >
          {fullscreen ? (
            <Shrink className="size-5" aria-hidden="true" />
          ) : (
            <Expand className="size-5" aria-hidden="true" />
          )}
        </Button>
      )}
      {canDelete && (
        <Button variant="ghost" size="icon-lg" className={iconButton} onClick={onDelete} aria-label="Delete photo">
          <Trash2 className="size-5" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
