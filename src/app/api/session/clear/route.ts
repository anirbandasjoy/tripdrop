import { route } from "@/lib/http/route";

export const dynamic = "force-dynamic";

/**
 * Called right after sign-out. Tells the browser to wipe everything this site stored on the
 * device: HTTP cache (photo previews, pages), Cache Storage, service workers, local/session
 * storage and IndexedDB. Same-origin only (CSRF-checked by `route`).
 */
export const POST = route(async () => {
  return new Response(null, {
    status: 204,
    headers: { "Clear-Site-Data": '"cache", "storage"', "Cache-Control": "no-store" },
  });
});
