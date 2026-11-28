import { z } from "zod";
import { getEnv } from "@/env";
import { assertAlbumExists } from "@/features/albums/services/album-service";
import { uploadPhoto } from "@/features/uploads/services/upload-service";
import { requireUser } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { json } from "@/lib/http/responses";
import { clientKey, route } from "@/lib/http/route";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const uploadQuerySchema = z.object({
  filename: z.string().trim().min(1).max(255),
  albumId: idSchema.optional(),
});

/** Uploads exactly one original photo, streamed as the raw request body. */
export const POST = route(async (request) => {
  const admin = await requireUser(request);
  enforceRateLimit(`upload:${clientKey(request)}`, 600, 60_000);
  const env = getEnv();
  const params = new URL(request.url).searchParams;
  const query = uploadQuerySchema.parse({
    filename: params.get("filename") ?? undefined,
    albumId: params.get("albumId") || undefined,
  });
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > env.MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
    throw new AppError("PAYLOAD_TOO_LARGE", `Photos must be ${env.MAX_UPLOAD_SIZE_MB} MB or smaller.`);
  }
  if (!request.body) throw new AppError("VALIDATION_FAILED", "The file is empty.");
  if (query.albumId) await assertAlbumExists(query.albumId);
  const photo = await uploadPhoto({
    body: request.body,
    filename: query.filename,
    albumId: query.albumId ?? null,
    actorId: admin.userId,
  });
  return json(photo, { status: 201 });
});
