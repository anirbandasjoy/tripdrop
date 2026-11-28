/** Deterministic, credential-free environment for unit tests. */
Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1:27017",
  MONGODB_DB_NAME: "tripdrop_unit",
  BETTER_AUTH_SECRET: "unit-test-secret-unit-test-secret-1234",
  BETTER_AUTH_URL: "http://localhost:3000",
  STORAGE_DRIVER: "local",
  CRON_SECRET: "unit-cron-secret-unit-cron-secret-1234",
});
