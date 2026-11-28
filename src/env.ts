import { z } from "zod";

const numberFromEnv = (fallback: number) => z.coerce.number().int().positive().default(fallback);

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    MONGODB_DB_NAME: z.string().min(1).default("tripdrop"),
    BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
    BETTER_AUTH_URL: z.url(),
    TRUSTED_ORIGINS: z.string().default(""),
    /** Defaults to "local" in development/test and "cloudinary" in production. */
    STORAGE_DRIVER: z.enum(["cloudinary", "local"]).optional(),
    STORAGE_LOCAL_DIR: z.string().default(".storage"),
    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),
    CLOUDINARY_ROOT_FOLDER: z.string().default("tripdrop"),
    /** Optional: enables "Forgot password?" emails via Resend (https://resend.com). */
    RESEND_API_KEY: z.string().optional(),
    EMAIL_FROM: z.string().optional(),
    CRON_SECRET: z.string().min(32, "CRON_SECRET must be at least 32 characters"),
    MAX_UPLOAD_SIZE_MB: numberFromEnv(20),
    MAX_BATCH_UPLOAD_COUNT: numberFromEnv(100),
    UPLOAD_CONCURRENCY: numberFromEnv(3),
    PHOTO_RETENTION_DAYS: numberFromEnv(7),
    CLEANUP_INTERVAL_MINUTES: numberFromEnv(5),
    MAX_ZIP_PHOTOS: numberFromEnv(500),
    MAX_ZIP_SIZE_MB: numberFromEnv(4096),
    MAX_CONCURRENT_ZIPS: numberFromEnv(2),
    ALLOW_HEIC: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    ALLOW_VIDEO: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    MAX_VIDEO_SIZE_MB: numberFromEnv(100),
  })
  .transform((value) => ({
    ...value,
    STORAGE_DRIVER:
      value.STORAGE_DRIVER ?? (value.NODE_ENV === "production" ? ("cloudinary" as const) : ("local" as const)),
  }))
  .superRefine((value, ctx) => {
    if (value.STORAGE_DRIVER === "cloudinary") {
      for (const key of ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"] as const) {
        if (!value[key] || value[key].startsWith("your-"))
          ctx.addIssue({ code: "custom", path: [key], message: `${key} is required` });
      }
    }
    if (value.STORAGE_DRIVER === "local" && value.NODE_ENV === "production") {
      ctx.addIssue({
        code: "custom",
        path: ["STORAGE_DRIVER"],
        message: "The local storage driver is for development and tests only",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

/** Validates environment lazily so `next build` can run without runtime secrets. */
export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`Invalid environment configuration:\n${details.join("\n")}`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function resetEnvCache() {
  cachedEnv = undefined;
}
