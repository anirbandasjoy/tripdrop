import { describe, expect, it } from "vitest";
import { expiryInfo, formatBytes } from "@/lib/utils/format";

const HOUR = 3_600_000;
const now = Date.UTC(2026, 0, 1);
const at = (ms: number) => new Date(now + ms).toISOString();

describe("expiryInfo", () => {
  it("labels days, tomorrow, hours and expired", () => {
    expect(expiryInfo(at(6 * 24 * HOUR + HOUR), now).label).toBe("Expires in 6 days");
    expect(expiryInfo(at(30 * HOUR), now).label).toBe("Expires tomorrow");
    expect(expiryInfo(at(3 * HOUR), now)).toEqual({ label: "Expires in 3 hours", expired: false, soon: true });
    expect(expiryInfo(at(-1), now)).toEqual({ label: "Expired", expired: true, soon: true });
  });

  it("flags only the last 24 hours as soon", () => {
    expect(expiryInfo(at(25 * HOUR), now).soon).toBe(false);
    expect(expiryInfo(at(23 * HOUR), now).soon).toBe(true);
  });
});

describe("formatBytes", () => {
  it("formats human-readable sizes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(20 * 1024 * 1024)).toBe("20 MB");
  });
});
