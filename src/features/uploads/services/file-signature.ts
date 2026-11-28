import { fileTypeFromBuffer } from "file-type";
import { AppError } from "@/lib/errors/app-error";

export interface DetectedImage {
  format: string;
  mimeType: string;
}

const BASE_FORMATS: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const EXTENSION_TO_FORMAT: Record<string, string> = {
  jpg: "jpg",
  jpeg: "jpg",
  jfif: "jpg",
  png: "png",
  webp: "webp",
  gif: "gif",
  avif: "avif",
  heic: "heic",
  heif: "heic",
};

export const SIGNATURE_BYTES = 4100;

/**
 * Detects the real image format from file content (magic bytes) and verifies it agrees with
 * the filename extension. SVG, executables and anything unrecognised are rejected.
 */
export async function detectImage(head: Uint8Array, filename: string, allowHeic: boolean): Promise<DetectedImage> {
  const detected = await fileTypeFromBuffer(head);
  const allowed: Record<string, string> = allowHeic ? { ...BASE_FORMATS, heic: "image/heic" } : BASE_FORMATS;
  const format = detected?.ext === "heif" ? "heic" : detected?.ext;
  if (!format || !allowed[format]) {
    const message =
      format === "heic"
        ? "HEIC/HEIF photos are not supported yet. Please export them as JPEG."
        : "This file is not a supported image (JPEG, PNG, WebP, GIF or AVIF).";
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", message);
  }
  const extension = filename.toLowerCase().split(".").pop() ?? "";
  const claimed = EXTENSION_TO_FORMAT[extension];
  if (claimed && claimed !== format) {
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", "The file extension does not match its actual content.");
  }
  if (!claimed && filename.includes(".")) {
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", "This file type is not supported.");
  }
  return { format, mimeType: allowed[format] };
}
