"use client";

import { Camera, CloudUpload, FolderUp, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { openPicker } from "@/features/uploads/lib/picker-registry";
import { useUploadConfig } from "@/features/uploads/upload-config";

/** Large upload target. Drops are handled app-wide by the global overlay; this offers the pickers. */
export function DropZone({ targetLabel }: { targetLabel: string }) {
  const { maxSizeMb, maxVideoSizeMb, maxBatch, allowVideo } = useUploadConfig();
  return (
    <div className="bg-card flex flex-col items-center rounded-3xl border-2 border-dashed px-5 py-10 text-center md:py-14">
      <button
        type="button"
        onClick={() => openPicker("files")}
        className="bg-accent text-accent-foreground mb-4 flex size-16 items-center justify-center rounded-3xl transition-transform active:scale-95"
        aria-label="Choose photos to upload"
      >
        <CloudUpload className="size-8" aria-hidden="true" />
      </button>
      <p className="text-lg font-semibold">
        <span className="hidden md:inline">Drag photos or folders anywhere</span>
        <span className="md:hidden">Add photos & videos</span>
      </p>
      <p className="text-muted-foreground mt-1 text-sm">
        Uploading into <span className="text-foreground font-medium">{targetLabel}</span>
      </p>
      <div className="mt-6 grid w-full max-w-md gap-2 sm:grid-cols-2">
        <Button size="lg" className="h-12 rounded-xl" onClick={() => openPicker("files")}>
          <ImagePlus aria-hidden="true" />
          Choose photos
        </Button>
        <Button size="lg" variant="outline" className="h-12 rounded-xl" onClick={() => openPicker("folder")}>
          <FolderUp aria-hidden="true" />
          Upload folder
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-12 rounded-xl sm:col-span-2 md:hidden"
          onClick={() => openPicker("camera")}
        >
          <Camera aria-hidden="true" />
          Take photo
        </Button>
      </div>
      <p className="text-muted-foreground mt-6 max-w-md text-xs leading-relaxed">
        Photos (incl. iPhone HEIC) up to {maxSizeMb} MB{allowVideo ? ` · videos up to ${maxVideoSizeMb} MB` : ""} ·{" "}
        {maxBatch} at a time. Originals are never compressed. Tip: paste images with{" "}
        <kbd className="rounded border px-1">Ctrl</kbd>/<kbd className="rounded border px-1">⌘</kbd>+
        <kbd className="rounded border px-1">V</kbd>.
      </p>
    </div>
  );
}
