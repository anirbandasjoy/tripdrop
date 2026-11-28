"use client";

import { previewUrl } from "@/features/photos/lib/photo-api";
import type { PhotoDto } from "@/features/photos/types/photo-dto";

/** Native player (inline on iPhone) streaming a web-playable rendition with seeking. */
export function LightboxVideo({ photo }: { photo: PhotoDto }) {
  return (
    <div className="flex size-full items-center justify-center bg-black">
      <video
        key={photo.id}
        src={`/api/photos/${photo.id}/stream`}
        poster={previewUrl(photo.id, 1280)}
        controls
        playsInline
        autoPlay
        preload="metadata"
        className="max-h-full max-w-full"
        aria-label={photo.filename}
      >
        Your browser cannot play this video. Use Download to save the original.
      </video>
    </div>
  );
}
