import { z } from "zod";
import { completeDirectUpload } from "@/features/uploads/services/direct-upload-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { readJson, route } from "@/lib/http/route";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

/** Display-only metadata reported by Cloudinary to the browser; bounded to sane values. */
const schema = z.object({ durationSec: z.number().min(0).max(86_400).nullish() });

/** Verifies the stored asset with Cloudinary and makes the photo/video visible. */
export const POST = route<{ id: string }>(async (request, params) => {
  const user = await requireUser(request);
  const body = schema.parse((await readJson(request)) ?? {});
  return json(await completeDirectUpload(idSchema.parse(params.id), user, body.durationSec ?? null));
});
