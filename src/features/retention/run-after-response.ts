import { after } from "next/server";
import { logger } from "@/lib/logger";

/**
 * Runs work after the response is sent. Inside a request, Next.js `after()` keeps the serverless
 * function alive until it finishes (plain fire-and-forget would be frozen on Vercel). Outside a
 * request (CLI, tests) it simply runs in the background.
 */
export function runAfterResponse(label: string, task: () => Promise<unknown>) {
  const run = () => task().catch((error: unknown) => logger.error(`${label} failed`, { error }));
  try {
    after(run);
  } catch {
    void run();
  }
}
