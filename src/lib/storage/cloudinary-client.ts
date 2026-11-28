import { v2 as cloudinary } from "cloudinary";
import { getEnv } from "@/env";

let configured = false;

/** Configures the Cloudinary SDK once with server-side credentials. */
export function getCloudinary() {
  if (!configured) {
    const env = getEnv();
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export function isRetryableCloudinaryError(error: unknown) {
  if (typeof error !== "object" || error === null || !("http_code" in error)) return true;
  const code = Number(error.http_code);
  return code === 420 || code === 429 || code >= 500;
}
