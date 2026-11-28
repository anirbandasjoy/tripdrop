import { downloadOriginal } from "@/features/downloads/services/download-service";
import { requireUser } from "@/lib/auth/session";
import { route } from "@/lib/http/route";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

export const GET = route<{ id: string }>(async (request, params) => {
  await requireUser(request);
  return downloadOriginal(idSchema.parse(params.id), request.signal);
});
