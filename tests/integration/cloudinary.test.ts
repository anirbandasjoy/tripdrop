import { Readable } from "node:stream";
import { describe, expect, it } from "vitest";
import { resetEnvCache } from "@/env";
import { createCloudinaryProvider } from "@/lib/storage/cloudinary-provider";
import { makePng, readAll } from "../support/images";

/**
 * Real Cloudinary round trip. Runs only when a dedicated TEST account is configured:
 *   CLOUDINARY_TEST_CLOUD_NAME, CLOUDINARY_TEST_API_KEY, CLOUDINARY_TEST_API_SECRET
 * Never point these at production storage.
 */
const configured = Boolean(
  process.env.CLOUDINARY_TEST_CLOUD_NAME &&
  process.env.CLOUDINARY_TEST_API_KEY &&
  process.env.CLOUDINARY_TEST_API_SECRET,
);

describe.skipIf(!configured)("Cloudinary provider (real test account)", () => {
  it("stores originals byte-for-byte, serves protected previews, and deletes assets", async () => {
    Object.assign(process.env, {
      CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_TEST_CLOUD_NAME,
      CLOUDINARY_API_KEY: process.env.CLOUDINARY_TEST_API_KEY,
      CLOUDINARY_API_SECRET: process.env.CLOUDINARY_TEST_API_SECRET,
    });
    resetEnvCache();
    const provider = createCloudinaryProvider();
    const bytes = makePng(64, 48, 42);
    const id = crypto.randomUUID();
    const stored = await provider.uploadOriginal({
      publicId: id,
      folder: "tripdrop-test/integration",
      body: Readable.from([bytes]),
    });
    const ref = {
      storagePublicId: stored.publicId,
      resourceType: "image",
      deliveryType: "authenticated",
      format: "png",
    };
    try {
      expect(stored).toMatchObject({ width: 64, height: 48, bytes: bytes.length, deliveryType: "authenticated" });
      const original = await provider.openOriginal(ref);
      expect((await readAll(original.body)).equals(bytes)).toBe(true);
      const preview = await provider.openPreview(ref, 320, "image/webp");
      expect((await readAll(preview.body)).length).toBeGreaterThan(0);
      const publicUrl = `https://res.cloudinary.com/${process.env.CLOUDINARY_TEST_CLOUD_NAME}/image/authenticated/${stored.publicId}.png`;
      expect((await fetch(publicUrl)).ok).toBe(false);
    } finally {
      await provider.deleteAsset(ref);
    }
    await expect(provider.openOriginal(ref)).rejects.toThrow();
  });
});
