import { getDb } from "@/db/client";

export const dynamic = "force-dynamic";

/** Minimal health check: reports only liveness and database reachability. */
export async function GET() {
  try {
    await getDb().command({ ping: 1 });
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
