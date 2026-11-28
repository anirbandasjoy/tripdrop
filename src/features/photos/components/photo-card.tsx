"use client";

import { memo, useRef, useState } from "react";
import { ExpiryChip, SelectToggle, VideoBadge } from "@/features/photos/components/photo-card-overlays";
import { previewUrl } from "@/features/photos/lib/photo-api";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { cn } from "@/lib/utils";

interface PhotoCardProps {
  photo: PhotoDto;
  masonry: boolean;
  selected: boolean;
  selecting: boolean;
  onOpen: (id: string) => void;
  onToggle: (id: string) => void;
}

const LONG_PRESS_MS = 450;

function PhotoCardBase({ photo, masonry, selected, selecting, onOpen, onToggle }: PhotoCardProps) {
  const timer = useRef<number | null>(null);
  const longPressed = useRef(false);
  const [loaded, setLoaded] = useState(false);
  const startPress = () => {
    longPressed.current = false;
    timer.current = window.setTimeout(() => {
      longPressed.current = true;
      onToggle(photo.id);
    }, LONG_PRESS_MS);
  };
  const cancelPress = () => timer.current && window.clearTimeout(timer.current);
  const handleClick = () => {
    if (longPressed.current) return;
    if (selecting) onToggle(photo.id);
    else onOpen(photo.id);
  };

  return (
    <div
      className={cn(
        "group bg-muted relative overflow-hidden rounded-none sm:rounded-lg",
        !loaded && "skeleton-shimmer",
        masonry ? "mb-1.5 break-inside-avoid sm:mb-2" : "aspect-square",
      )}
    >
      <button
        type="button"
        onClick={handleClick}
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onContextMenu={(event) => event.preventDefault()}
        aria-label={`${selecting ? (selected ? "Deselect" : "Select") : "Open"} ${photo.filename}`}
        aria-pressed={selecting ? selected : undefined}
        className="block size-full select-none"
        style={masonry ? { aspectRatio: `${photo.width || 1} / ${photo.height || 1}` } : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- authenticated, non-cacheable preview proxy */}
        <img
          src={previewUrl(photo.id, masonry ? 640 : 320)}
          srcSet={`${previewUrl(photo.id, 320)} 320w, ${previewUrl(photo.id, 640)} 640w`}
          sizes="(min-width: 1280px) 15vw, (min-width: 768px) 22vw, 33vw"
          alt={photo.filename}
          width={photo.width || undefined}
          height={photo.height || undefined}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          decoding="async"
          draggable={false}
          className={cn(
            "size-full object-cover transition-[transform,opacity] duration-300",
            loaded ? "opacity-100" : "opacity-0",
            selected && "scale-[0.92] rounded-md",
          )}
        />
      </button>
      <SelectToggle
        filename={photo.filename}
        selected={selected}
        visible={selecting || selected}
        onToggle={() => onToggle(photo.id)}
      />
      <ExpiryChip expiresAt={photo.expiresAt} />
      {photo.mediaType === "video" && <VideoBadge durationSec={photo.durationSec} />}
    </div>
  );
}

export const PhotoCard = memo(PhotoCardBase);
