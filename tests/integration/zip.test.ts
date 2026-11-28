import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { downloadZip } from "@/features/downloads/services/download-service";
import { findActivePhotosByIds } from "@/features/photos/repositories/photo-repository";
import { readAll } from "../support/images";
import { ACTOR, uploadTestPhoto, setupTestDatabase } from "../support/integration-helpers";

setupTestDatabase();

describe("ZIP downloads", () => {
  it("preserves original bytes in STORE mode and de-duplicates filenames", async () => {
    const first = await uploadTestPhoto("same.png", 1);
    const second = await uploadTestPhoto("same.png", 2);
    const photos = await findActivePhotosByIds([first.photo.id, second.photo.id]);
    const response = downloadZip(photos, "trip", new Request("http://localhost/api/downloads/batch"), ACTOR);
    expect(response.headers.get("content-type")).toBe("application/zip");
    const zip = await readAll((response as Response).body!);
    const dir = mkdtempSync(path.join(os.tmpdir(), "tripdrop-zip-"));
    writeFileSync(path.join(dir, "a.zip"), zip);
    const listing = execFileSync("unzip", ["-v", path.join(dir, "a.zip")]).toString();
    expect(listing).toMatch(/Stored.*same\.png/);
    expect(listing).toMatch(/Stored.*same \(1\)\.png/);
    execFileSync("unzip", ["-q", path.join(dir, "a.zip"), "-d", path.join(dir, "out")]);
    expect(readFileSync(path.join(dir, "out", "same.png")).equals(first.bytes)).toBe(true);
    expect(readFileSync(path.join(dir, "out", "same (1).png")).equals(second.bytes)).toBe(true);
  });

  it("supports a dry run and rejects empty archives", async () => {
    const { photo } = await uploadTestPhoto();
    const photos = await findActivePhotosByIds([photo.id]);
    const dry = await (downloadZip(photos, "t", new Request("http://localhost/x?dryRun=1"), ACTOR) as Response).json();
    expect(dry).toEqual({ count: 1, totalBytes: photo.sizeBytes });
    expect(() => downloadZip([], "t", new Request("http://localhost/x"), ACTOR)).toThrow(/no available photos/);
  });
});
