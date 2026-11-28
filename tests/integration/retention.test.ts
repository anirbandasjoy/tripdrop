import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { cleanupJobsCollection, photosCollection } from "@/db/collections";
import { getEnv } from "@/env";
import { downloadOriginal } from "@/features/downloads/services/download-service";
import { getAccessiblePhoto, listPhotos } from "@/features/photos/services/photo-service";
import { runCleanup } from "@/features/retention/cleanup-service";
import { getStorage } from "@/lib/storage";
import { uploadTestPhoto, setupTestDatabase } from "../support/integration-helpers";

setupTestDatabase();

const expire = (id: string) =>
  photosCollection().updateOne({ _id: id }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
const assetPath = async (id: string) => {
  const photo = await photosCollection().findOne({ _id: id });
  return path.resolve(getEnv().STORAGE_LOCAL_DIR, "originals", photo!.storagePublicId ?? "");
};

describe("seven-day retention", () => {
  it("makes expired photos inaccessible immediately, before any cleanup runs", async () => {
    const { photo } = await uploadTestPhoto();
    await expire(photo.id);
    await expect(getAccessiblePhoto(photo.id)).rejects.toMatchObject({ code: "EXPIRED", status: 410 });
    await expect(downloadOriginal(photo.id, new AbortController().signal)).rejects.toMatchObject({ status: 410 });
    const page = await listPhotos({ limit: 10, expiry: "all", sort: "newest" });
    expect(page.items).toHaveLength(0);
  });

  it("cleanup deletes the stored asset and strips metadata", async () => {
    const { photo } = await uploadTestPhoto("private-name.png");
    const file = await assetPath(photo.id);
    expect(existsSync(file)).toBe(true);
    await expire(photo.id);
    const summary = await runCleanup();
    expect(summary).toMatchObject({ expiredQueued: 1, processed: 1, failed: 0 });
    expect(existsSync(file)).toBe(false);
    const tombstone = await photosCollection().findOne({ _id: photo.id });
    expect(tombstone).toMatchObject({ status: "DELETED" });
    expect(tombstone?.originalFilename).toBeUndefined();
    expect(tombstone?.checksum).toBeUndefined();
  });

  it("retries failed deletions with backoff and keeps the photo inaccessible", async () => {
    const { photo } = await uploadTestPhoto();
    await expire(photo.id);
    const storage = getStorage("local");
    const spy = vi.spyOn(storage, "deleteAsset").mockRejectedValueOnce(new Error("provider down"));
    const first = await runCleanup();
    expect(first).toMatchObject({ processed: 0, failed: 1 });
    const job = await cleanupJobsCollection().findOne({ photoId: photo.id });
    expect(job).toMatchObject({ status: "FAILED", attempts: 1, lastError: "provider down" });
    expect(job!.nextAttemptAt.getTime()).toBeGreaterThan(Date.now());
    await expect(getAccessiblePhoto(photo.id)).rejects.toMatchObject({ status: 410 });
    await cleanupJobsCollection().updateOne({ _id: job!._id }, { $set: { nextAttemptAt: new Date(0) } });
    const second = await runCleanup();
    expect(second).toMatchObject({ processed: 1, failed: 0 });
    expect(spy).toHaveBeenCalledTimes(2);
    spy.mockRestore();
  });

  it("is safe when several cleanup runs execute concurrently", async () => {
    const uploads = await Promise.all([1, 2, 3, 4, 5].map((seed) => uploadTestPhoto(`p${seed}.png`, seed)));
    await Promise.all(uploads.map(({ photo }) => expire(photo.id)));
    const spy = vi.spyOn(getStorage("local"), "deleteAsset");
    const results = await Promise.all([runCleanup(), runCleanup(), runCleanup()]);
    expect(results.reduce((sum, run) => sum + run.processed, 0)).toBe(5);
    expect(results.reduce((sum, run) => sum + run.expiredQueued, 0)).toBe(5);
    expect(spy).toHaveBeenCalledTimes(5);
    expect(await photosCollection().countDocuments({ status: "DELETED" })).toBe(5);
    spy.mockRestore();
  });
});
