"use client";

import { passkeyClient } from "@better-auth/passkey/client";
import { adminClient, twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { accessControl, authRoles } from "@/lib/auth/roles";

/** Browser auth client. Session tokens live only in HTTP-only cookies. */
export const authClient = createAuthClient({
  plugins: [twoFactorClient(), passkeyClient(), adminClient({ ac: accessControl, roles: authRoles })],
});
