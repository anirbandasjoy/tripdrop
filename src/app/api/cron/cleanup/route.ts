import { getEnv } from "@/env";
import { runCleanup } from "@/features/retention/cleanup-service";
import { errorResponse, json } from "@/lib/http/responses";
import { AppError } from "@/lib/errors/app-error";
import { secretsMatch } from "@/lib/security/secret-compare";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Machine-to-machine endpoint called by the cron container with `Authorization: Bearer <CRON_SECRET>`. */
export async function POST(request: Request) {
  try {
    const header = request.headers.get("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token || !secretsMatch(token, getEnv().CRON_SECRET)) {
      throw new AppError("UNAUTHORIZED", "Invalid cron credentials");
    }
    return json(await runCleanup());
  } catch (error) {
    return errorResponse(error);
  }
}
