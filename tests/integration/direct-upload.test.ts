import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { photosCollection } from "@/db/collections";
import { resetEnvCache } from "@/env";
import { completeDirectUpload, startDirectUpload } from "@/features/uploads/services/direct-upload-service";
import { ACTOR, MEMBER, OTHER_USER, setupTestDatabase } from "../support/integration-helpers";

const stored = vi.hoisted(() => ({ value: null as null | Record<string, unknown> }));
vi.mock("@/lib/storage/cloudinary-direct", () => ({
  signDirectUpload: (input: { publicId: string; kind: string }) => ({
    url: `https://api.cloudinary.com/v1_1/demo/${input.kind}/upload`,
    fields: { public_id: input.publicId, signature: "sig" },
    chunkSize: 20 * 1024 * 1024,
  }),
  fetchUploadedResource: async () => stored.value,
}));

setupTestDatabase();
const saved = { ...process.env };
beforeAll(() => {
  Object.assign(process.env, {
    STORAGE_DRIVER: "cloudinary",
    CLOUDINARY_CLOUD_NAME: "demo",
    CLOUDINARY_API_KEY: "k",
    CLOUDINARY_API_SECRET: "s",
  });
  resetEnvCache();
});
afterAll(() => {
  process.env = saved;
  resetEnvCache();
});

const start = (filename: string, size = 500_000) =>
  startDirectUpload({ filename, size, albumId: null, actorId: ACTOR });

describe("direct browser → Cloudinary uploads", () => {
  it("signs a video upload, then activates it with Cloudinary's real metadata", async () => {
    const ticket = await start("IMG_0042.MOV", 40_000_000);
    expect(ticket).toMatchObject({ kind: "video", url: expect.stringContaining("/video/upload") });
    stored.value = { assetId: "a1", format: "mov", bytes: 39_000_000, width: 1920, height: 1080, durationSec: 12.4 };
    const dto = await completeDirectUpload(ticket.photoId, MEMBER);
    expect(dto).toMatchObject({
      mediaType: "video",
      durationSec: 12.4,
      sizeBytes: 39_000_000,
      mimeType: "video/quicktime",
    });
    expect(new Date(dto.expiresAt).getTime() - new Date(dto.uploadedAt).getTime()).toBe(7 * 86_400_000);
  });

  it("accepts iPhone HEIC photos", async () => {
    const ticket = await start("IMG_0001.HEIC");
    stored.value = { assetId: "a2", format: "heic", bytes: 800_000, width: 4032, height: 3024, durationSec: null };
    await expect(completeDirectUpload(ticket.photoId, MEMBER)).resolves.toMatchObject({
      mediaType: "image",
      format: "heic",
    });
  });

  it("rejects bad types up front, and wrong or oversized content after upload", async () => {
    await expect(start("evil.svg")).rejects.toMatchObject({ status: 415 });
    await expect(start("huge.mp4", 500 * 1024 * 1024)).rejects.toMatchObject({ status: 413 });
    const ticket = await start("photo.jpg");
    stored.value = { assetId: "a3", format: "jpg", bytes: 900 * 1024 * 1024, width: 1, height: 1, durationSec: null };
    await expect(completeDirectUpload(ticket.photoId, MEMBER)).rejects.toMatchObject({ status: 413 });
    expect(await photosCollection().findOne({ _id: ticket.photoId })).toMatchObject({ status: "FAILED" });
  });

  it("only the uploader can complete their own upload", async () => {
    const ticket = await start("photo.jpg");
    await expect(
      completeDirectUpload(ticket.photoId, { userId: OTHER_USER, isSuperAdmin: false }),
    ).rejects.toMatchObject({ status: 404 });
  });
});
