import { describe, expect, it } from "vitest";
import { groupPickedFolder } from "@/features/uploads/lib/collect-files";
import { computeUploadStats, formatDuration } from "@/features/uploads/lib/upload-stats";
import type { UploadItem } from "@/features/uploads/store/upload-item";

const item = (size: number, patch: Partial<UploadItem>): UploadItem => ({
  id: crypto.randomUUID(),
  file: new File([new Uint8Array(size)], "a.jpg"),
  previewUrl: "",
  status: "queued",
  progress: 0,
  error: null,
  retryable: true,
  albumId: null,
  photoId: null,
  startedAt: null,
  ...patch,
});

describe("computeUploadStats", () => {
  it("aggregates progress, speed and time left", () => {
    const now = 10_000;
    const stats = computeUploadStats(
      [
        item(1000, { status: "done", progress: 1, startedAt: 0 }),
        item(1000, { status: "uploading", progress: 0.5, startedAt: 0 }),
        item(1000, { status: "queued" }),
        item(1000, { status: "failed", error: "x" }),
        item(1000, { status: "cancelled" }),
      ],
      now,
    );
    expect(stats).toMatchObject({ total: 5, done: 1, failed: 1, active: 2, totalBytes: 4000, sentBytes: 1500 });
    expect(stats.bytesPerSecond).toBe(150);
    expect(stats.secondsLeft).toBe(10);
  });

  it("reports no ETA before uploads start", () => {
    expect(computeUploadStats([item(10, {})]).secondsLeft).toBeNull();
  });

  it("formats durations", () => {
    expect(formatDuration(42)).toBe("42 sec");
    expect(formatDuration(600)).toBe("10 min");
    expect(formatDuration(3900)).toBe("1 h 5 min");
  });
});

describe("groupPickedFolder", () => {
  it("groups folder-picker files by top-level folder", () => {
    const file = (path: string) => {
      const value = new File(["x"], path.split("/").pop() ?? "f");
      Object.defineProperty(value, "webkitRelativePath", { value: path });
      return value;
    };
    const groups = groupPickedFolder([file("Trip/a.jpg"), file("Trip/day2/b.jpg"), file("Picnic/c.jpg")]);
    expect(groups.map((group) => [group.folderName, group.files.length])).toEqual([
      ["Trip", 2],
      ["Picnic", 1],
    ]);
  });
});
