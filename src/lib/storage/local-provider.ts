import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { imageSizeFromFile } from "image-size/fromFile";
import { getEnv } from "@/env";
import { openRange } from "@/lib/storage/local-range";
import { StorageError, type StorageProvider, type StorageRef } from "@/lib/storage/types";

/**
 * Development/test-only provider that keeps originals on local disk so the full app can run
 * without Cloudinary credentials. Rejected in production by env validation.
 */
export function createLocalProvider(): StorageProvider {
  const root = path.resolve(getEnv().STORAGE_LOCAL_DIR, "originals");

  const resolveAsset = (publicId: string) => {
    const target = path.resolve(root, publicId);
    if (!target.startsWith(`${root}${path.sep}`)) throw new StorageError("Invalid storage path", false);
    return target;
  };

  const open = async (ref: StorageRef) => {
    const file = resolveAsset(ref.storagePublicId);
    const info = await stat(file).catch(() => null);
    if (!info) throw new StorageError("Asset not found", false);
    const body = Readable.toWeb(createReadStream(file)) as ReadableStream<Uint8Array>;
    return { body, contentType: null, contentLength: info.size };
  };

  return {
    name: "local",
    async uploadOriginal({ publicId, folder, body, kind }) {
      const storagePublicId = `${folder}/${publicId}`;
      const file = resolveAsset(storagePublicId);
      await mkdir(path.dirname(file), { recursive: true });
      try {
        await pipeline(body, createWriteStream(file, { flags: "wx" }));
        const [info, size] = await Promise.all([
          stat(file),
          imageSizeFromFile(file).catch(() => ({ width: 0, height: 0, orientation: 1 })),
        ]);
        const rotated = (size.orientation ?? 1) >= 5;
        return {
          assetId: null,
          publicId: storagePublicId,
          resourceType: kind ?? "image",
          deliveryType: "local",
          width: rotated ? size.height : size.width,
          height: rotated ? size.width : size.height,
          bytes: info.size,
        };
      } catch (error) {
        await rm(file, { force: true });
        throw error instanceof StorageError ? error : new StorageError("Local upload failed", false);
      }
    },
    openOriginal: (ref) => open(ref),
    openPreview: (ref) => open(ref),
    openPlayback: (ref, range) => openRange(resolveAsset(ref.storagePublicId), range),
    async deleteAsset(ref) {
      await rm(resolveAsset(ref.storagePublicId), { force: true });
    },
  };
}
