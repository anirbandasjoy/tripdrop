import { z } from "zod";
import { assertAlbumExists } from "@/features/albums/services/album-service";
import { startDirectUpload } from "@/features/uploads/services/direct-upload-service";
import { requireUser } from "@/lib/auth/session";
import { json } from "@/lib/http/responses";
import { clientKey, readJson, route } from "@/lib/http/route";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { idSchema } from "@/lib/utils/ids";

export const dynamic = "force-dynamic";

const schema = z.object({
  filename: z.string().trim().min(1).max(255),
  size: z.number().int().positive(),
  albumId: idSchema.nullish(),
});

/** Signs a browser → Cloudinary upload for one photo or video. */
export const POST = route(async (request) => {
  const user = await requireUser(request);
  enforceRateLimit(`upload:${clientKey(request)}`, 600, 60_000);
  const input = schema.parse(await readJson(request));
  if (input.albumId) await assertAlbumExists(input.albumId);
  return json(await startDirectUpload({ ...input, albumId: input.albumId ?? null, actorId: user.userId }), {
    status: 201,
  });
});
