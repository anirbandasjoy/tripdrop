/** Shared (client + server) rules for which media TripDrop accepts. */
export type MediaKind = "image" | "video";

export const IMAGE_FORMATS: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  heic: "image/heic",
};

export const VIDEO_FORMATS: Record<string, string> = {
  mp4: "video/mp4",
  mov: "video/quicktime",
  m4v: "video/x-m4v",
  webm: "video/webm",
  "3gp": "video/3gpp",
};

/** Filename extension → canonical format. */
const EXTENSION_ALIASES: Record<string, string> = { jpeg: "jpg", jfif: "jpg", heif: "heic", qt: "mov" };

export interface MediaPolicy {
  allowHeic: boolean;
  allowVideo: boolean;
}

export interface ClassifiedMedia {
  kind: MediaKind;
  format: string;
  mimeType: string;
}

export function formatFromFilename(filename: string) {
  const extension = filename.toLowerCase().split(".").pop() ?? "";
  return EXTENSION_ALIASES[extension] ?? extension;
}

/** Classifies a canonical format (e.g. from magic bytes or Cloudinary) under the current policy. */
export function classifyFormat(format: string, policy: MediaPolicy): ClassifiedMedia | null {
  if (format === "heic" && !policy.allowHeic) return null;
  if (IMAGE_FORMATS[format]) return { kind: "image", format, mimeType: IMAGE_FORMATS[format] };
  if (policy.allowVideo && VIDEO_FORMATS[format]) return { kind: "video", format, mimeType: VIDEO_FORMATS[format] };
  return null;
}

export function acceptAttribute(policy: MediaPolicy) {
  const images = Object.entries(IMAGE_FORMATS).filter(([format]) => format !== "heic" || policy.allowHeic);
  const types = images.map(([, mime]) => mime);
  if (policy.allowHeic) types.push("image/heif", ".heic", ".heif");
  if (policy.allowVideo) types.push(...Object.values(VIDEO_FORMATS), ".mov", ".m4v");
  return types.join(",");
}

export function allowedFormats(kind: MediaKind, policy: MediaPolicy) {
  const source = kind === "image" ? IMAGE_FORMATS : VIDEO_FORMATS;
  return Object.keys(source).filter((format) => format !== "heic" || policy.allowHeic);
}
