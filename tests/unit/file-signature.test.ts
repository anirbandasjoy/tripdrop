import { describe, expect, it } from "vitest";
import { detectImage } from "@/features/uploads/services/file-signature";
import { makePng } from "../support/images";

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1, ...Array(200).fill(0)]);
const heic = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypheic"), Buffer.alloc(200)]);

describe("detectImage", () => {
  it("accepts real images by content", async () => {
    await expect(detectImage(makePng(4, 4), "photo.png", false)).resolves.toEqual({
      format: "png",
      mimeType: "image/png",
    });
    await expect(detectImage(jpeg, "IMG_1.JPEG", false)).resolves.toMatchObject({ format: "jpg" });
  });

  it("rejects SVG, executables and junk", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    await expect(detectImage(svg, "x.svg", false)).rejects.toMatchObject({ code: "UNSUPPORTED_MEDIA_TYPE" });
    await expect(detectImage(Buffer.from("MZ\x90\x00binary"), "x.jpg", false)).rejects.toMatchObject({ status: 415 });
  });

  it("rejects extension/content mismatches", async () => {
    await expect(detectImage(jpeg, "photo.png", false)).rejects.toThrow(/does not match/);
  });

  it("rejects HEIC unless explicitly enabled", async () => {
    await expect(detectImage(heic, "a.heic", false)).rejects.toThrow(/HEIC/);
    await expect(detectImage(heic, "a.heic", true)).resolves.toMatchObject({ format: "heic" });
  });
});
