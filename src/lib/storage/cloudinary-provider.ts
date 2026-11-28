import { pipeline } from "node:stream/promises";
import type { UploadApiResponse } from "cloudinary";
import { getCloudinary, isRetryableCloudinaryError } from "@/lib/storage/cloudinary-client";
import { DELIVERY_TYPE, originalUrl, playbackUrl, previewUrl } from "@/lib/storage/cloudinary-urls";
import { fetchUpstream } from "@/lib/storage/fetch-upstream";
import { StorageError, type StorageProvider, type StorageRef } from "@/lib/storage/types";

const resourceType = (ref: Pick<StorageRef, "resourceType">) => (ref.resourceType === "video" ? "video" : "image");

export function createCloudinaryProvider(): StorageProvider {
  return {
    name: "cloudinary",
    /** Server-side streamed upload (used for images when not uploading directly from the browser). */
    async uploadOriginal({ publicId, folder, body }) {
      const cloudinary = getCloudinary();
      let result: UploadApiResponse;
      try {
        result = await new Promise<UploadApiResponse>((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              public_id: `${folder}/${publicId}`,
              asset_folder: folder,
              type: DELIVERY_TYPE,
              resource_type: "auto",
              overwrite: false,
              unique_filename: false,
              use_filename: false,
            },
            (error, response) =>
              error || !response ? reject(error ?? new Error("Empty response")) : resolve(response),
          );
          pipeline(body, stream).catch(reject);
        });
      } catch (error) {
        throw new StorageError("Cloudinary upload failed", isRetryableCloudinaryError(error));
      }
      if (result.existing === true) throw new StorageError("Refusing to overwrite an existing asset", false);
      return {
        assetId: result.asset_id,
        publicId: result.public_id,
        resourceType: result.resource_type,
        deliveryType: result.type,
        width: result.width,
        height: result.height,
        bytes: result.bytes,
      };
    },
    openOriginal: (ref, signal) => fetchUpstream(originalUrl(ref), { signal }),
    openPreview: (ref, width, accept, signal) => fetchUpstream(previewUrl(ref, width), { accept, signal }),
    openPlayback: (ref, range, signal) => fetchUpstream(playbackUrl(ref), { range, signal }),
    async deleteAsset(ref) {
      try {
        const response: unknown = await getCloudinary().uploader.destroy(ref.storagePublicId, {
          resource_type: resourceType(ref),
          type: DELIVERY_TYPE,
          invalidate: true,
        });
        const outcome = typeof response === "object" && response && "result" in response ? response.result : null;
        if (outcome !== "ok" && outcome !== "not found") throw new Error(`Unexpected result: ${String(outcome)}`);
      } catch (error) {
        throw new StorageError("Cloudinary deletion failed", isRetryableCloudinaryError(error));
      }
    },
  };
}
