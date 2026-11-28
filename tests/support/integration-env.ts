import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Integration tests run against a real MongoDB (TEST_MONGODB_URI, default local) in a dedicated
 * throwaway database, with the local storage driver in a temp directory. Never production storage.
 */
Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017",
  MONGODB_DB_NAME: `tripdrop_test_${process.pid}`,
  BETTER_AUTH_SECRET: "integration-secret-integration-secret-12",
  BETTER_AUTH_URL: "http://localhost:3000",
  STORAGE_DRIVER: "local",
  STORAGE_LOCAL_DIR: mkdtempSync(path.join(os.tmpdir(), "tripdrop-test-")),
  CRON_SECRET: "integration-cron-secret-integration-cron",
  MAX_UPLOAD_SIZE_MB: "1",
});
