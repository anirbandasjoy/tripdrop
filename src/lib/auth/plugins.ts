import { passkey } from "@better-auth/passkey";
import { admin, twoFactor } from "better-auth/plugins";
import { APP_NAME, SUPER_ADMIN_ROLE, USER_ROLE } from "@/config/app";
import { accessControl, authRoles } from "@/lib/auth/roles";

/** Auth plugins shared by the app and the bootstrap CLI. */
export function buildAuthPlugins(baseUrl: string) {
  const url = new URL(baseUrl);
  return tuple(
    twoFactor({ issuer: APP_NAME }),
    passkey({ rpID: url.hostname, rpName: APP_NAME, origin: url.origin }),
    admin({
      ac: accessControl,
      roles: authRoles,
      defaultRole: USER_ROLE,
      adminRoles: [SUPER_ADMIN_ROLE],
      bannedUserMessage: "Your account has been suspended. Contact the trip organiser.",
    }),
  );
}

/** Keeps each plugin's own type (not a union array) so session fields like role are inferred. */
function tuple<T extends unknown[]>(...items: T): T {
  return items;
}
