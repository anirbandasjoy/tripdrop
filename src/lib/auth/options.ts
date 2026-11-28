import type { BetterAuthOptions } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APP_NAME } from "@/config/app";
import { getDb, getMongoClient, lazyMongo } from "@/db/client";
import { getEnv } from "@/env";
import { buildAuthPlugins } from "@/lib/auth/plugins";
import { resetPasswordEmail } from "@/lib/email/reset-password-email";
import { sendEmail } from "@/lib/email/send-email";

const SESSION_SECONDS = 60 * 60 * 24 * 7;
const RESET_TOKEN_MINUTES = 30;

/** Shared Better Auth configuration used by the app and the bootstrap CLI. */
export function buildAuthOptions(mode: { allowSignUp: boolean }) {
  const env = getEnv();
  const trustedOrigins = env.TRUSTED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return {
    appName: APP_NAME,
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [new URL(env.BETTER_AUTH_URL).origin, ...trustedOrigins],
    database: mongodbAdapter(lazyMongo(getDb), { client: lazyMongo(getMongoClient) }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !mode.allowSignUp,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: RESET_TOKEN_MINUTES * 60,
      // Always answers the same way whether or not the email exists (no account enumeration).
      sendResetPassword: async ({ user, url }) => {
        await sendEmail(resetPasswordEmail({ to: user.email, name: user.name, url, minutes: RESET_TOKEN_MINUTES }));
      },
    },
    session: { expiresIn: SESSION_SECONDS, updateAge: 60 * 60 * 24 },
    rateLimit: {
      enabled: env.NODE_ENV !== "test",
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
        "/two-factor/verify-totp": { window: 60, max: 5 },
        "/two-factor/verify-backup-code": { window: 60, max: 5 },
        "/change-password": { window: 60, max: 5 },
        "/passkey/verify-authentication": { window: 60, max: 10 },
        "/request-password-reset": { window: 60, max: 3 },
        "/reset-password": { window: 60, max: 5 },
      },
    },
    advanced: {
      useSecureCookies: env.NODE_ENV === "production",
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
    },
    // Impersonation is never used; sign-up exists only in the isolated bootstrap CLI.
    disabledPaths: [
      ...(mode.allowSignUp ? [] : ["/sign-up/email"]),
      "/admin/impersonate-user",
      "/admin/stop-impersonating",
    ],
    plugins: buildAuthPlugins(env.BETTER_AUTH_URL),
    telemetry: { enabled: false },
  } satisfies BetterAuthOptions;
}
