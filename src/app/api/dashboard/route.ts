import { getDashboard } from "@/features/dashboard/services/dashboard-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { route } from "@/lib/http/route";

export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  await requireUser(request);
  return json(await getDashboard());
});
