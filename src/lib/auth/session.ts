import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SUPER_ADMIN_ROLE, USER_ROLE, type AppRole } from "@/config/app";
import { getAuth } from "@/lib/auth/server";
import { AppError } from "@/lib/errors/app-error";

export interface AppSession {
  userId: string;
  email: string;
  name: string;
  role: AppRole;
  isSuperAdmin: boolean;
  sessionId: string;
  twoFactorEnabled: boolean;
}

type SessionCheck = { kind: "anonymous" } | { kind: "banned" } | { kind: "user"; session: AppSession };

async function checkSession(requestHeaders: Headers): Promise<SessionCheck> {
  const result = await getAuth().api.getSession({ headers: requestHeaders });
  if (!result) return { kind: "anonymous" };
  if (result.user.banned) return { kind: "banned" };
  const role: AppRole = result.user.role === SUPER_ADMIN_ROLE ? SUPER_ADMIN_ROLE : USER_ROLE;
  return {
    kind: "user",
    session: {
      userId: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role,
      isSuperAdmin: role === SUPER_ADMIN_ROLE,
      sessionId: result.session.id,
      twoFactorEnabled: Boolean(result.user.twoFactorEnabled),
    },
  };
}

/** Route Handlers: any signed-in, non-banned user. Throws 401/403 otherwise. */
export async function requireUser(request: Request): Promise<AppSession> {
  const check = await checkSession(request.headers);
  if (check.kind === "anonymous") throw new AppError("UNAUTHORIZED", "Your session has expired. Please sign in again.");
  if (check.kind === "banned") throw new AppError("FORBIDDEN", "Your account has been suspended.");
  return check.session;
}

/** Route Handlers: super administrator only. */
export async function requireSuperAdmin(request: Request): Promise<AppSession> {
  const session = await requireUser(request);
  if (!session.isSuperAdmin) throw new AppError("FORBIDDEN", "Only the super administrator can do this.");
  return session;
}

/** Server Components: redirects to /login unless signed in. */
export async function requireUserPage(): Promise<AppSession> {
  const check = await checkSession(await headers());
  if (check.kind !== "user") redirect(check.kind === "banned" ? "/login?banned=1" : "/login");
  return check.session;
}

/** Server Components: super admin pages; other users are sent to the dashboard. */
export async function requireSuperAdminPage(): Promise<AppSession> {
  const session = await requireUserPage();
  if (!session.isSuperAdmin) redirect("/dashboard");
  return session;
}

export async function getOptionalUser(): Promise<AppSession | null> {
  const check = await checkSession(await headers());
  return check.kind === "user" ? check.session : null;
}
