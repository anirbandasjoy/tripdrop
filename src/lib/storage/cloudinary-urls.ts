import { getCloudinary } from "@/lib/storage/cloudinary-client";
import type { StorageRef } from "@/lib/storage/types";

export const DELIVERY_TYPE = "authenticated";
const SIGNED_URL_TTL_SECONDS = 120;

/** Web-playable rendition; also requested eagerly at upload time so it is ready quickly. */
export const PLAYBACK_TRANSFORMATION = { width: 1280, crop: "limit", quality: "auto", video_codec: "h264" };
export const PLAYBACK_EAGER = "c_limit,q_auto,vc_h264,w_1280/mp4";

const isVideo = (ref: Pick<StorageRef, "resourceType">) => ref.resourceType === "video";

/** Untransformed original via the authenticated download API (byte-for-byte). */
export function originalUrl(ref: StorageRef) {
  return getCloudinary().utils.private_download_url(ref.storagePublicId, ref.format, {
    resource_type: isVideo(ref) ? "video" : "image",
    type: DELIVERY_TYPE,
    expires_at: Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS,
  });
}

/** Resized image, or for videos a still frame from the first second. */
export function previewUrl(ref: StorageRef, width: number) {
  const base = { type: DELIVERY_TYPE, sign_url: true, secure: true };
  if (isVideo(ref)) {
    return getCloudinary().url(ref.storagePublicId, {
      ...base,
      resource_type: "video",
      format: "jpg",
      transformation: [{ start_offset: "0", width, crop: "limit", quality: "auto" }],
    });
  }
  return getCloudinary().url(ref.storagePublicId, {
    ...base,
    resource_type: "image",
    transformation: [{ width, crop: "limit", quality: "auto", fetch_format: "auto" }],
  });
}

export function playbackUrl(ref: StorageRef) {
  return getCloudinary().url(ref.storagePublicId, {
    type: DELIVERY_TYPE,
    sign_url: true,
    secure: true,
    resource_type: "video",
    format: "mp4",
    transformation: [PLAYBACK_TRANSFORMATION],
  });
}
