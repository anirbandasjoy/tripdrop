import { completeDirectUpload } from "@/features/uploads/services/direct-upload-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { route } from "@/lib/http/route";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

/** Verifies the stored asset with Cloudinary and makes the photo/video visible. */
export const POST = route<{ id: string }>(async (request, params) => {
  const user = await requireUser(request);
  return json(await completeDirectUpload(idSchema.parse(params.id), user));
});
