import { afterEach, describe, expect, it } from "vitest";
import { getEnv, resetEnvCache } from "@/env";

const snapshot = { ...process.env };

describe("getEnv", () => {
  afterEach(() => {
    process.env = { ...snapshot };
    resetEnvCache();
  });

  it("applies documented defaults", () => {
    resetEnvCache();
    const env = getEnv();
    expect(env.MAX_UPLOAD_SIZE_MB).toBe(20);
    expect(env.PHOTO_RETENTION_DAYS).toBe(7);
    expect(env.UPLOAD_CONCURRENCY).toBe(3);
    expect(env.ALLOW_HEIC).toBe(true);
    expect(env.ALLOW_VIDEO).toBe(true);
    expect(env.MAX_VIDEO_SIZE_MB).toBe(100);
  });

  it("fails early on missing secrets", () => {
    delete process.env.BETTER_AUTH_SECRET;
    resetEnvCache();
    expect(() => getEnv()).toThrow(/BETTER_AUTH_SECRET/);
  });

  it("requires Cloudinary credentials and forbids local storage in production", () => {
    Object.assign(process.env, { NODE_ENV: "production", STORAGE_DRIVER: "local" });
    resetEnvCache();
    expect(() => getEnv()).toThrow(/development and tests only/);
    process.env.STORAGE_DRIVER = "cloudinary";
    resetEnvCache();
    expect(() => getEnv()).toThrow(/CLOUDINARY_API_SECRET/);
  });

  it("picks local storage in development and Cloudinary in production", () => {
    delete process.env.STORAGE_DRIVER;
    Object.assign(process.env, { NODE_ENV: "development" });
    resetEnvCache();
    expect(getEnv().STORAGE_DRIVER).toBe("local");
    Object.assign(process.env, {
      NODE_ENV: "production",
      CLOUDINARY_CLOUD_NAME: "demo",
      CLOUDINARY_API_KEY: "1",
      CLOUDINARY_API_SECRET: "your-api-secret",
    });
    resetEnvCache();
    expect(() => getEnv()).toThrow(/CLOUDINARY_API_SECRET/);
    process.env.CLOUDINARY_API_SECRET = "real-secret";
    resetEnvCache();
    expect(getEnv().STORAGE_DRIVER).toBe("cloudinary");
  });
});
