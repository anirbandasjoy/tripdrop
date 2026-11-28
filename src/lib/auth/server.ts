import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { buildAuthOptions } from "@/lib/auth/options";
import { recordAudit } from "@/features/audit/audit-service";

function createAuth() {
  const options = buildAuthOptions({ allowSignUp: false });
  return betterAuth({
    ...options,
    plugins: [...options.plugins, nextCookies()],
    databaseHooks: {
      session: {
        create: {
          after: async (session) => {
            await recordAudit({ action: "auth.login", actorId: session.userId });
          },
        },
      },
    },
  });
}

type Auth = ReturnType<typeof createAuth>;
type AuthGlobal = typeof globalThis & { __tripdropAuth?: Auth };

/** Lazily constructed so builds do not require runtime secrets. */
export function getAuth(): Auth {
  const globalRef = globalThis as AuthGlobal;
  globalRef.__tripdropAuth ??= createAuth();
  return globalRef.__tripdropAuth;
}
