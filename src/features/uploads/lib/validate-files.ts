import { classifyFormat, formatFromFilename, type MediaPolicy } from "@/features/uploads/lib/media-types";

export interface UploadLimits extends MediaPolicy {
  maxSizeMb: number;
  maxVideoSizeMb: number;
  maxBatch: number;
}

/**
 * Fast client-side pre-check for a friendlier experience. The server (or Cloudinary, for direct
 * uploads) re-validates the real content, so this is never relied on for security.
 */
export function partitionFiles(files: File[], limits: UploadLimits, alreadyQueued: number) {
  const accepted: File[] = [];
  const rejected: { name: string; reason: string }[] = [];
  for (const file of files) {
    const media = classifyFormat(formatFromFilename(file.name), limits);
    const maxMb = media?.kind === "video" ? limits.maxVideoSizeMb : limits.maxSizeMb;
    if (!media) {
      rejected.push({ name: file.name, reason: "Unsupported file type" });
    } else if (file.size > maxMb * 1024 * 1024) {
      rejected.push({
        name: file.name,
        reason: `${media.kind === "video" ? "Videos" : "Photos"} must be ${maxMb} MB or smaller`,
      });
    } else if (file.size === 0) {
      rejected.push({ name: file.name, reason: "Empty file" });
    } else if (alreadyQueued + accepted.length >= limits.maxBatch) {
      rejected.push({ name: file.name, reason: `Batch limit of ${limits.maxBatch} files reached` });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}
