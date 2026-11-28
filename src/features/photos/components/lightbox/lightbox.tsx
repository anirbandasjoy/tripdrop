"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { LightboxNav } from "@/features/photos/components/lightbox/lightbox-nav";
import { LightboxVideo } from "@/features/photos/components/lightbox/lightbox-video";
import { LightboxImage } from "@/features/photos/components/lightbox/lightbox-image";
import { LightboxToolbar } from "@/features/photos/components/lightbox/lightbox-toolbar";
import { PhotoDetails } from "@/features/photos/components/lightbox/photo-details";
import { useCurrentUser } from "@/features/auth/current-user";
import { canDeletePhoto } from "@/features/auth/permissions";
import type { PhotoDto } from "@/features/photos/types/photo-dto";

interface LightboxProps {
  photos: PhotoDto[];
  photo: PhotoDto;
  onNavigate: (id: string) => void;
  onClose: () => void;
  onNearEnd: () => void;
  onDelete: (photo: PhotoDto) => void;
}

/** Full-screen viewer. Downloads keep it open so the user can keep browsing. */
export default function Lightbox({ photos, photo, onNavigate, onClose, onNearEnd, onDelete }: LightboxProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const me = useCurrentUser();
  const [showDetails, setShowDetails] = useState(false);
  const index = photos.findIndex((item) => item.id === photo.id);
  const hasPrev = index > 0;
  const hasNext = index >= 0 && index < photos.length - 1;

  const go = useCallback(
    (direction: 1 | -1) => {
      const target = photos[index + direction];
      if (target) onNavigate(target.id);
    },
    [photos, index, onNavigate],
  );

  useEffect(() => {
    if (index >= photos.length - 5) onNearEnd();
  }, [index, photos.length, onNearEnd]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black" />
        <DialogPrimitive.Content
          ref={rootRef}
          className="fixed inset-0 z-50 flex flex-col bg-black text-white outline-none"
          aria-describedby={undefined}
        >
          <DialogPrimitive.Title className="sr-only">{photo.filename}</DialogPrimitive.Title>
          <LightboxToolbar
            photo={photo}
            position={index >= 0 ? `${index + 1} / ${photos.length}` : null}
            rootRef={rootRef}
            showDetails={showDetails}
            onToggleDetails={() => setShowDetails(!showDetails)}
            onDelete={() => onDelete(photo)}
            canDelete={canDeletePhoto(me, photo)}
          />
          <div className="relative flex min-h-0 flex-1">
            {photo.mediaType === "video" ? (
              <LightboxVideo photo={photo} />
            ) : (
              <LightboxImage key={photo.id} photo={photo} onSwipe={go} onDismiss={onClose} />
            )}
            <LightboxNav hasPrev={hasPrev} hasNext={hasNext} onGo={go} />
            {showDetails && (
              <aside
                aria-label="Photo details"
                className="pb-safe absolute inset-x-0 bottom-0 max-h-[55%] overflow-y-auto bg-black/85 p-5 backdrop-blur md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-80"
              >
                <PhotoDetails photo={photo} />
              </aside>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
