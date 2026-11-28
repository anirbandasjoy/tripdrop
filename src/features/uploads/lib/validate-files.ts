export interface UploadLimits {
  maxSizeMb: number;
  maxBatch: number;
  allowHeic: boolean;
}

const BASE_EXTENSIONS = ["jpg", "jpeg", "jfif", "png", "webp", "gif", "avif"];

export const acceptAttribute = (allowHeic: boolean) =>
  [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
    ...(allowHeic ? ["image/heic", "image/heif"] : []),
  ].join(",");

/**
 * Fast client-side pre-check for a friendlier experience. The server re-validates every
 * file by its actual content, so this is never relied on for security.
 */
export function partitionFiles(files: File[], limits: UploadLimits, alreadyQueued: number) {
  const extensions = limits.allowHeic ? [...BASE_EXTENSIONS, "heic", "heif"] : BASE_EXTENSIONS;
  const accepted: File[] = [];
  const rejected: { name: string; reason: string }[] = [];
  for (const file of files) {
    const extension = file.name.toLowerCase().split(".").pop() ?? "";
    if (!extensions.includes(extension)) {
      const heic = extension === "heic" || extension === "heif";
      rejected.push({
        name: file.name,
        reason: heic ? "HEIC is not supported yet — export as JPEG" : "Unsupported file type",
      });
    } else if (file.size > limits.maxSizeMb * 1024 * 1024) {
      rejected.push({ name: file.name, reason: `Larger than ${limits.maxSizeMb} MB` });
    } else if (file.size === 0) {
      rejected.push({ name: file.name, reason: "Empty file" });
    } else if (alreadyQueued + accepted.length >= limits.maxBatch) {
      rejected.push({ name: file.name, reason: `Batch limit of ${limits.maxBatch} photos reached` });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}
