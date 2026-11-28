"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Local preview thumbnail; falls back to an icon when the browser cannot decode the file. */
export function UploadThumb({ src, dimmed }: { src: string; dimmed: boolean }) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-md">
        <ImageOff className="size-5" aria-hidden="true" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail
    <img
      src={src}
      alt=""
      onError={() => setBroken(true)}
      className={cn("bg-muted size-10 shrink-0 rounded-md object-cover", dimmed && "opacity-50")}
    />
  );
}
