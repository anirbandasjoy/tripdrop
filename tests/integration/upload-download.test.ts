import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { photosCollection } from "@/db/collections";
import { downloadOriginal } from "@/features/downloads/services/download-service";
import { uploadPhoto } from "@/features/uploads/services/upload-service";
import { makePng, readAll, toStream } from "../support/images";
import { ACTOR, uploadTestPhoto, setupTestDatabase } from "../support/integration-helpers";

setupTestDatabase();

describe("upload → download round trip", () => {
  it("returns the original byte-for-byte with matching checksum and metadata", async () => {
    const { photo, bytes } = await uploadTestPhoto("Cox's Bazar.png", 7);
    expect(photo).toMatchObject({
      filename: "Cox's Bazar.png",
      width: 32,
      height: 24,
      format: "png",
      sizeBytes: bytes.length,
    });
    expect(photo.checksum).toBe(createHash("sha256").update(bytes).digest("hex"));
    const response = await downloadOriginal(photo.id, new AbortController().signal);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("content-disposition")).toContain("Cox's Bazar.png");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect((await readAll(response.body!)).equals(bytes)).toBe(true);
  });

  it("sets expiresAt exactly seven days after upload", async () => {
    const { photo } = await uploadTestPhoto();
    expect(new Date(photo.expiresAt).getTime() - new Date(photo.uploadedAt).getTime()).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("rejects invalid content and leaves no active record", async () => {
    const junk = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>");
    await expect(
      uploadPhoto({ body: toStream(junk), filename: "x.png", albumId: null, actorId: ACTOR }),
    ).rejects.toMatchObject({ status: 415 });
    expect(await photosCollection().countDocuments({ status: "ACTIVE" })).toBe(0);
  });

  it("enforces the size limit while streaming and records a compensating cleanup", async () => {
    const big = Buffer.concat([makePng(8, 8), Buffer.alloc(1024 * 1024 + 10)]);
    await expect(
      uploadPhoto({ body: toStream(big, 64 * 1024), filename: "big.png", albumId: null, actorId: ACTOR }),
    ).rejects.toMatchObject({ status: 413 });
    expect(await photosCollection().countDocuments({ status: "FAILED" })).toBe(1);
  });
});
