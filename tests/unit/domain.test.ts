import { describe, expect, it } from "vitest";
import type { PhotoDoc } from "@/db/types";
import { cursorFilter, encodeCursor } from "@/features/photos/repositories/photo-cursor";
import { buildGalleryFilter } from "@/features/photos/repositories/photo-filters";
import { MAX_SELECTION, selectionSchema } from "@/features/photos/schemas/gallery-query";
import { nextRetryDelay } from "@/features/retention/cleanup-queue";
import { buildAuthOptions } from "@/lib/auth/options";

const id = "3f1c2b8e-8a0d-4c3e-9d1a-5b6f7e8a9c0d";

describe("cleanup retry backoff", () => {
  it("grows exponentially and is capped at 6 hours", () => {
    const fixed = () => 0.5;
    expect(nextRetryDelay(1, fixed)).toBe(60_000);
    expect(nextRetryDelay(3, fixed)).toBe(240_000);
    expect(nextRetryDelay(50, fixed)).toBe(6 * 60 * 60 * 1000);
  });
});

describe("photo cursor", () => {
  it("round-trips a keyset position", () => {
    const uploadedAt = new Date("2026-01-01T00:00:00Z");
    const cursor = encodeCursor("newest", { _id: id, uploadedAt } as PhotoDoc);
    expect(cursorFilter("newest", cursor)).toEqual({
      $or: [{ uploadedAt: { $lt: uploadedAt } }, { uploadedAt, _id: { $lt: id } }],
    });
    expect(cursorFilter("newest", "garbage")).toBeNull();
  });
});

describe("gallery filter", () => {
  it("always restricts to active, unexpired photos and escapes search", () => {
    const now = new Date("2026-01-01T00:00:00Z");
    const filter = buildGalleryFilter({ q: "a.b*", expiry: "all", sort: "newest" }, now);
    expect(filter).toMatchObject({
      status: "ACTIVE",
      expiresAt: { $gt: now },
      originalFilename: { $regex: "a\\.b\\*" },
    });
  });
});

describe("selection schema", () => {
  it("enforces the server-side selection limit", () => {
    expect(selectionSchema.safeParse({ ids: [id] }).success).toBe(true);
    expect(selectionSchema.safeParse({ ids: Array(MAX_SELECTION + 1).fill(id) }).success).toBe(false);
    expect(selectionSchema.safeParse({ ids: ["not-a-uuid"] }).success).toBe(false);
  });
});

describe("auth configuration", () => {
  it("disables public sign-up in the application", () => {
    const options = buildAuthOptions({ allowSignUp: false });
    expect(options.emailAndPassword.disableSignUp).toBe(true);
    expect(options.disabledPaths).toContain("/sign-up/email");
    expect(options.rateLimit.customRules["/sign-in/email"]).toEqual({ window: 60, max: 10 });
  });
});
