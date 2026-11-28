import type { PhotoDoc } from "@/db/types";

export interface PhotoDto {
  id: string;
  albumId: string | null;
  filename: string;
  mimeType: string;
  format: string;
  mediaType: "image" | "video";
  durationSec: number | null;
  width: number;
  height: number;
  sizeBytes: number;
  checksum: string | null;
  uploadedBy: string;
  uploaderName: string;
  uploadedAt: string;
  expiresAt: string;
}

export interface PhotoPage {
  items: PhotoDto[];
  nextCursor: string | null;
  /** Total matching photos; only computed for the first page. */
  total: number | null;
}

export function toPhotoDto(photo: PhotoDoc, nameOf: (userId: string) => string = () => ""): PhotoDto {
  return {
    id: photo._id,
    albumId: photo.albumId,
    filename: photo.originalFilename,
    mimeType: photo.mimeType,
    format: photo.format,
    mediaType: photo.resourceType === "video" ? "video" : "image",
    durationSec: photo.durationSec ?? null,
    width: photo.width,
    height: photo.height,
    sizeBytes: photo.sizeBytes,
    checksum: photo.checksum,
    uploadedBy: photo.uploadedBy,
    uploaderName: nameOf(photo.uploadedBy),
    uploadedAt: (photo.uploadedAt ?? photo.createdAt).toISOString(),
    expiresAt: (photo.expiresAt ?? photo.createdAt).toISOString(),
  };
}
