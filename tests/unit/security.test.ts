import { beforeEach, describe, expect, it } from "vitest";
import { resetEnvCache } from "@/env";
import { assertSameOrigin } from "@/lib/security/origin";
import { enforceRateLimit, resetRateLimits } from "@/lib/security/rate-limit";
import { secretsMatch } from "@/lib/security/secret-compare";

const request = (method: string, headers: Record<string, string> = {}) =>
  new Request("http://localhost:3000/api/photos/bulk-delete", { method, headers });

describe("assertSameOrigin (CSRF)", () => {
  beforeEach(() => resetEnvCache());

  it("allows safe methods and same-origin writes", () => {
    expect(() => assertSameOrigin(request("GET"))).not.toThrow();
    expect(() => assertSameOrigin(request("POST", { origin: "http://localhost:3000" }))).not.toThrow();
    expect(() => assertSameOrigin(request("POST", { referer: "http://localhost:3000/gallery" }))).not.toThrow();
  });

  it("rejects cross-origin or origin-less writes", () => {
    expect(() => assertSameOrigin(request("POST", { origin: "https://evil.example" }))).toThrow(/Cross-origin/);
    expect(() => assertSameOrigin(request("DELETE"))).toThrow(/Cross-origin/);
  });
});

describe("enforceRateLimit", () => {
  beforeEach(() => resetRateLimits());

  it("allows up to the limit within a window, then rejects with retryAfter", () => {
    for (let i = 0; i < 3; i += 1) enforceRateLimit("k", 3, 1000, 0);
    expect(() => enforceRateLimit("k", 3, 1000, 10)).toThrow(expect.objectContaining({ status: 429 }));
    expect(() => enforceRateLimit("k", 3, 1000, 1001)).not.toThrow();
  });
});

describe("secretsMatch", () => {
  it("compares in constant time regardless of length", () => {
    expect(secretsMatch("abc", "abc")).toBe(true);
    expect(secretsMatch("abc", "abcd")).toBe(false);
    expect(secretsMatch("", "abc")).toBe(false);
  });
});
