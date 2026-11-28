import { getEnv } from "@/env";
import { AppError } from "@/lib/errors/app-error";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function allowedOrigins(): Set<string> {
  const env = getEnv();
  const extra = env.TRUSTED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return new Set([new URL(env.BETTER_AUTH_URL).origin, ...extra]);
}

/**
 * CSRF defence for state-changing requests: the browser-supplied Origin (or Referer)
 * must match a trusted origin. Combined with SameSite=Lax cookies.
 */
export function assertSameOrigin(request: Request) {
  if (SAFE_METHODS.has(request.method)) return;
  const origin = request.headers.get("origin") ?? refererOrigin(request.headers.get("referer"));
  if (!origin || !allowedOrigins().has(origin)) {
    throw new AppError("FORBIDDEN", "Cross-origin request rejected");
  }
}

function refererOrigin(referer: string | null) {
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}
