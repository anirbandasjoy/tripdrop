"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useZoomPan } from "@/features/photos/components/lightbox/use-zoom-pan";
import { previewUrl } from "@/features/photos/lib/photo-api";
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
        <Loader2 className="absolute size-8 animate-spin text-white/70" aria-label="Loading photo" />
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
        className="max-h-full max-w-full object-contain will-change-transform"
      />
    </div>
  );
}
