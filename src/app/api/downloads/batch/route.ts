import { downloadZip } from "@/features/downloads/services/download-service";
import { selectionSchema } from "@/features/photos/schemas/gallery-query";
import { resolveSelection } from "@/features/photos/services/photo-service";
import { requireUser } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { readJson, route } from "@/lib/http/route";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Accepts JSON or a native form post (field `selection`) so browsers can download natively. */
async function readSelection(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/x-www-form-urlencoded") && !type.includes("multipart/form-data")) {
    return readJson(request);
  }
  const raw = (await request.formData()).get("selection");
  if (typeof raw !== "string") throw new AppError("VALIDATION_FAILED", "Missing selection");
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new AppError("VALIDATION_FAILED", "Invalid selection");
  }
}

export const POST = route(async (request) => {
  const admin = await requireUser(request);
  const selection = selectionSchema.parse(await readSelection(request));
  const photos = await resolveSelection(selection, admin.userId);
  const stamp = new Date().toISOString().slice(0, 10);
  return downloadZip(photos, `tripdrop-photos-${stamp}`, request, admin.userId);
});
