import { pipeline } from "node:stream/promises";
import type { UploadApiResponse } from "cloudinary";
import { getCloudinary, isRetryableCloudinaryError } from "@/lib/storage/cloudinary-client";
import { fetchUpstream } from "@/lib/storage/fetch-upstream";
import { StorageError, type StorageProvider, type StorageRef } from "@/lib/storage/types";

const DELIVERY_TYPE = "authenticated";
const RESOURCE_TYPE = "image";
const SIGNED_URL_TTL_SECONDS = 120;

export function createCloudinaryProvider(): StorageProvider {
  return {
    name: "cloudinary",
    async uploadOriginal({ publicId, folder, body }) {
      const cloudinary = getCloudinary();
      let result: UploadApiResponse | undefined;
      const upload = new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            public_id: `${folder}/${publicId}`,
            asset_folder: folder,
            type: DELIVERY_TYPE,
            resource_type: RESOURCE_TYPE,
            overwrite: false,
            unique_filename: false,
            use_filename: false,
          },
          (error, response) => (error || !response ? reject(error ?? new Error("Empty response")) : resolve(response)),
        );
        pipeline(body, stream).catch(reject);
      });
      try {
        result = await upload;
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
    async openOriginal(ref, signal) {
      const url = getCloudinary().utils.private_download_url(ref.storagePublicId, ref.format, {
        resource_type: RESOURCE_TYPE,
        type: DELIVERY_TYPE,
        expires_at: Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS,
      });
      return fetchUpstream(url, null, signal);
    },
    async openPreview(ref, width, accept, signal) {
      const url = getCloudinary().url(ref.storagePublicId, {
        type: DELIVERY_TYPE,
        resource_type: RESOURCE_TYPE,
        sign_url: true,
        secure: true,
        transformation: [{ width, crop: "limit", quality: "auto", fetch_format: "auto" }],
      });
      return fetchUpstream(url, accept, signal);
    },
    async deleteAsset(ref: Omit<StorageRef, "format">) {
      try {
        const response: unknown = await getCloudinary().uploader.destroy(ref.storagePublicId, {
          resource_type: RESOURCE_TYPE,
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
