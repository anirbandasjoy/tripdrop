"use client";

import { useCurrentUser } from "@/features/auth/current-user";
import { formatDuration } from "@/features/photos/components/photo-card-overlays";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { expiryInfo, formatBytes, formatDateTime } from "@/lib/utils/format";

/** Detailed metadata shown in the viewer (kept off gallery cards to keep them clean). */
export function PhotoDetails({ photo }: { photo: PhotoDto }) {
  const me = useCurrentUser();
  const expiry = expiryInfo(photo.expiresAt);
  const rows = [
    { label: "Filename", value: photo.filename },
    { label: "Uploaded by", value: photo.uploadedBy === me.userId ? "You" : photo.uploaderName || "Member" },
    { label: "Dimensions", value: photo.width ? `${photo.width} × ${photo.height}` : "Unknown" },
    { label: "File size", value: formatBytes(photo.sizeBytes) },
    ...(photo.mediaType === "video"
      ? [{ label: "Length", value: formatDuration(photo.durationSec) || "Unknown" }]
      : []),
    { label: "Format", value: photo.format.toUpperCase() },
    { label: "Uploaded", value: formatDateTime(photo.uploadedAt) },
    { label: "Expires", value: formatDateTime(photo.expiresAt) },
    { label: "Availability", value: expiry.label },
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="text-white/60">{row.label}</dt>
          <dd
            className={
              row.label === "Availability" && expiry.soon ? "text-warning font-medium" : "break-all text-white"
            }
          >
            {row.value}
          </dd>
        </div>
      ))}
      {photo.checksum && (
        <div className="contents">
          <dt className="text-white/60">SHA-256</dt>
          <dd className="font-mono text-[11px] break-all text-white/80">{photo.checksum}</dd>
        </div>
      )}
    </dl>
  );
}
