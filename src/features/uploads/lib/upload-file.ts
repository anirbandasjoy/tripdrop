"use client";

import { uploadDirect } from "@/features/uploads/lib/direct-upload";
import { uploadViaServer } from "@/features/uploads/lib/upload-request";

/** Cloudinary deployments upload straight from the browser; local dev streams through the server. */
export function uploadFile(
  direct: boolean,
  id: string,
  file: File,
  albumId: string | null,
  onProgress: (ratio: number) => void,
) {
  return direct ? uploadDirect(id, file, albumId, onProgress) : uploadViaServer(id, file, albumId, onProgress);
}
