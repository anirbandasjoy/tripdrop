import { fileTypeFromBuffer } from "file-type";
import {
  classifyFormat,
  formatFromFilename,
  type ClassifiedMedia,
  type MediaPolicy,
} from "@/features/uploads/lib/media-types";
import { AppError } from "@/lib/errors/app-error";

export type DetectedImage = ClassifiedMedia;

export const SIGNATURE_BYTES = 4100;

const CONTAINER_ALIASES: Record<string, string> = { heif: "heic", qt: "mov", m4v: "m4v" };

/** Same container family (e.g. an iPhone .MOV is reported as mov or mp4 depending on brand). */
const compatible = (claimed: string, actual: string) =>
  claimed === actual || (["mp4", "mov", "m4v"].includes(claimed) && ["mp4", "mov", "m4v"].includes(actual));

/**
 * Detects the real format from file content (magic bytes) and verifies it agrees with the filename
 * extension. SVG, executables and anything unrecognised are rejected.
 */
export async function detectImage(head: Uint8Array, filename: string, policy: MediaPolicy): Promise<DetectedImage> {
  const detected = await fileTypeFromBuffer(head);
  const actual = detected ? (CONTAINER_ALIASES[detected.ext] ?? detected.ext) : undefined;
  const media = actual ? classifyFormat(actual, policy) : null;
  if (!actual || !media) {
    const message =
      actual === "heic"
        ? "HEIC/HEIF photos are not enabled on this server."
        : "This file is not a supported photo or video.";
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", message);
  }
  const claimed = filename.includes(".") ? formatFromFilename(filename) : actual;
  if (!compatible(claimed, actual)) {
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", "The file extension does not match its actual content.");
  }
  return media;
}
