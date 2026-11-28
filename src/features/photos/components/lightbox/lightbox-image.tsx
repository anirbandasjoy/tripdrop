"use client";

import { useState } from "react";
import { useZoomPan } from "@/features/photos/components/lightbox/use-zoom-pan";
import { previewUrl } from "@/features/photos/lib/photo-api";
import { cn } from "@/lib/utils";
import type { PhotoDto } from "@/features/photos/types/photo-dto";

interface LightboxImageProps {
  photo: PhotoDto;
  onSwipe: (direction: 1 | -1) => void;
  onDismiss?: () => void;
}

export function LightboxImage({ photo, onSwipe, onDismiss }: LightboxImageProps) {
  // Rendered with key={photo.id}, so zoom and loading state reset naturally per photo.
  const { style, handlers, dismissProgress } = useZoomPan(onSwipe, onDismiss);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="relative flex size-full touch-none items-center justify-center overflow-hidden select-none"
      style={{ opacity: 1 - dismissProgress * 0.6 }}
      {...handlers}
    >
      {!loaded && !failed && (
        // Progressive load: a small, blurred preview appears instantly, then the sharp image fades in.
        // eslint-disable-next-line @next/next/no-img-element -- authenticated preview proxy
        <img
          src={previewUrl(photo.id, 320)}
          alt=""
          aria-hidden="true"
          className="absolute max-h-full max-w-full scale-105 object-contain blur-xl"
          style={{
            aspectRatio: photo.width && photo.height ? `${photo.width} / ${photo.height}` : undefined,
            width: "100%",
          }}
        />
      )}
      {failed && (
        <p className="absolute px-6 text-center text-sm text-white/80">
          This photo could not be loaded. It may have expired.
        </p>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- authenticated preview proxy */}
      <img
        src={previewUrl(photo.id, 1280)}
        srcSet={`${previewUrl(photo.id, 1280)} 1280w, ${previewUrl(photo.id, 2048)} 2048w`}
        sizes="100vw"
        alt={photo.filename}
        width={photo.width || undefined}
        height={photo.height || undefined}
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={style}
        className={cn(
          "max-h-full max-w-full object-contain transition-opacity duration-300 will-change-transform",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
