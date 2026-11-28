import { describe, expect, it } from "vitest";
import { contentDisposition, createUniqueNamer, sanitizeFilename } from "@/lib/security/filename";

describe("sanitizeFilename", () => {
  it("strips paths and traversal", () => {
    expect(sanitizeFilename("../../etc/passwd")).toBe("passwd");
    expect(sanitizeFilename("C:\\Users\\me\\beach.jpg")).toBe("beach.jpg");
    expect(sanitizeFilename("..")).toBe("photo");
  });

  it("removes control and reserved characters", () => {
    expect(sanitizeFilename("a<b>:c\u0000.jpg")).toBe("a_b__c_.jpg");
    expect(sanitizeFilename("con.jpg")).toBe("con_.jpg");
  });

  it("keeps unicode names and limits length", () => {
    expect(sanitizeFilename("কক্সবাজার.jpg")).toBe("কক্সবাজার.jpg");
    expect(sanitizeFilename(`${"x".repeat(400)}.jpg`).length).toBeLessThanOrEqual(180);
  });
});

describe("createUniqueNamer", () => {
  it("deduplicates case-insensitively", () => {
    const name = createUniqueNamer();
    expect([name("a.jpg"), name("A.jpg"), name("a.jpg"), name("b")]).toEqual(["a.jpg", "A (1).jpg", "a (2).jpg", "b"]);
  });
});

describe("contentDisposition", () => {
  it("emits ASCII fallback and RFC 5987 UTF-8 name", () => {
    expect(contentDisposition('ছবি "1".jpg')).toBe(
      `attachment; filename="___ _1_.jpg"; filename*=UTF-8''${encodeURIComponent('ছবি "1".jpg')}`,
    );
  });
});
