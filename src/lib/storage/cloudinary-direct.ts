import "server-only";
import { getEnv } from "@/env";
import { getCloudinary, isRetryableCloudinaryError } from "@/lib/storage/cloudinary-client";
import { DELIVERY_TYPE, PLAYBACK_EAGER } from "@/lib/storage/cloudinary-urls";
import { StorageError } from "@/lib/storage/types";

export interface DirectUploadTicket {
  url: string;
  fields: Record<string, string>;
  /** Files larger than this are sent in chunks (Cloudinary chunked upload protocol). */
  chunkSize: number;
}

const CHUNK_SIZE = 20 * 1024 * 1024;

/**
 * Signs a one-shot browser → Cloudinary upload for exactly this public id, delivery type and
 * format list. The secret never leaves the server; the signature expires after ~1 hour.
 */
export function signDirectUpload(input: {
  publicId: string;
  folder: string;
  kind: "image" | "video";
  formats: string[];
}): DirectUploadTicket {
  const env = getEnv();
  const params: Record<string, string> = {
    timestamp: String(Math.floor(Date.now() / 1000)),
    public_id: input.publicId,
    asset_folder: input.folder,
    type: DELIVERY_TYPE,
    overwrite: "false",
    allowed_formats: input.formats.join(","),
    ...(input.kind === "video" ? { eager: PLAYBACK_EAGER, eager_async: "true" } : {}),
  };
  const signature = getCloudinary().utils.api_sign_request(params, env.CLOUDINARY_API_SECRET ?? "");
  return {
    url: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${input.kind}/upload`,
    fields: { ...params, api_key: env.CLOUDINARY_API_KEY ?? "", signature },
    chunkSize: CHUNK_SIZE,
  };
}

export interface UploadedResource {
  assetId: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
  durationSec: number | null;
}

/** Reads what Cloudinary actually stored (authoritative size and format), or null if missing. */
export async function fetchUploadedResource(
  publicId: string,
  kind: "image" | "video",
): Promise<UploadedResource | null> {
  try {
    const resource: unknown = await getCloudinary().api.resource(publicId, {
      type: DELIVERY_TYPE,
      resource_type: kind,
    });
    if (typeof resource !== "object" || resource === null) return null;
    const value = resource as Record<string, unknown>;
    return {
      assetId: String(value.asset_id),
      format: String(value.format).toLowerCase(),
      bytes: Number(value.bytes),
      width: Number(value.width ?? 0),
      height: Number(value.height ?? 0),
      durationSec: typeof value.duration === "number" ? value.duration : null,
    };
  } catch (error) {
    const code =
      typeof error === "object" && error && "error" in error
        ? (error as { error?: { http_code?: number } }).error?.http_code
        : undefined;
    if (code === 404) return null;
    throw new StorageError("Could not verify the upload", isRetryableCloudinaryError(error));
  }
}
