import { describe, expect, it } from "vitest";
import { detectImage } from "@/features/uploads/services/file-signature";
import { acceptAttribute, classifyFormat, formatFromFilename } from "@/features/uploads/lib/media-types";
import { partitionFiles } from "@/features/uploads/lib/validate-files";
import { dayLabel, groupByDay } from "@/features/photos/lib/group-by-day";
import type { PhotoDto } from "@/features/photos/types/photo-dto";

const policy = { allowHeic: true, allowVideo: true };
// ISO-BMFF headers as written by iPhones (HEIC photo, MOV video) and Android (MP4).
const ftyp = (brand: string) =>
  Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from(`ftyp${brand}`), Buffer.alloc(300)]);

describe("media classification", () => {
  it("accepts iPhone HEIC photos and common video formats", () => {
    expect(classifyFormat(formatFromFilename("IMG_0001.HEIC"), policy)).toMatchObject({
      kind: "image",
      format: "heic",
    });
    expect(classifyFormat(formatFromFilename("IMG_0002.MOV"), policy)).toMatchObject({
      kind: "video",
      mimeType: "video/quicktime",
    });
    expect(classifyFormat(formatFromFilename("clip.mp4"), policy)).toMatchObject({ kind: "video" });
    expect(classifyFormat("svg", policy)).toBeNull();
    expect(classifyFormat("mp4", { allowHeic: true, allowVideo: false })).toBeNull();
  });

  it("detects real video/HEIC content from magic bytes", async () => {
    await expect(detectImage(ftyp("heic"), "IMG_1.HEIC", policy)).resolves.toMatchObject({
      kind: "image",
      format: "heic",
    });
    await expect(detectImage(ftyp("qt  "), "IMG_2.MOV", policy)).resolves.toMatchObject({
      kind: "video",
      format: "mov",
    });
    await expect(detectImage(ftyp("isom"), "clip.mp4", policy)).resolves.toMatchObject({
      kind: "video",
      format: "mp4",
    });
    await expect(detectImage(ftyp("isom"), "fake.jpg", policy)).rejects.toThrow(/does not match/);
  });

  it("applies separate size limits to photos and videos", () => {
    const limits = { ...policy, maxSizeMb: 1, maxVideoSizeMb: 3, maxBatch: 10 };
    const file = (name: string, mb: number) => new File([new Uint8Array(mb * 1024 * 1024)], name);
    const { accepted, rejected } = partitionFiles([file("a.mov", 2), file("b.heic", 2), file("c.exe", 1)], limits, 0);
    expect(accepted.map((item) => item.name)).toEqual(["a.mov"]);
    expect(rejected.map((item) => item.reason)).toEqual(["Photos must be 1 MB or smaller", "Unsupported file type"]);
    expect(acceptAttribute(policy)).toContain("video/quicktime");
  });
});

describe("day grouping", () => {
  const now = new Date(2026, 10, 29, 12);
  const at = (date: Date) => ({ id: String(date.getTime()), uploadedAt: date.toISOString() }) as PhotoDto;
  it("labels today, yesterday and older days", () => {
    expect(dayLabel(new Date(2026, 10, 29, 1), now)).toBe("Today");
    expect(dayLabel(new Date(2026, 10, 28, 23), now)).toBe("Yesterday");
    const groups = groupByDay(
      [at(new Date(2026, 10, 29, 9)), at(new Date(2026, 10, 29, 8)), at(new Date(2026, 10, 28, 9))],
      now,
    );
    expect(groups.map((group) => [group.label, group.photos.length])).toEqual([
      ["Today", 2],
      ["Yesterday", 1],
    ]);
  });
});
