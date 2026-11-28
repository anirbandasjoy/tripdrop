import { listUsers } from "@/features/users/services/user-service";
import { requireSuperAdmin } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { route } from "@/lib/http/route";

export const dynamic = "force-dynamic";

/** Super admin only. User creation/ban/removal go through Better Auth's /api/auth/admin/* endpoints. */
export const GET = route(async (request) => {
  await requireSuperAdmin(request);
  return json(await listUsers(request.headers));
});
