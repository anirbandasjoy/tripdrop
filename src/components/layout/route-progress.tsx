"use client";

import NextTopLoader from "nextjs-toploader";

/** Thin indigo bar at the top of the screen while navigating between routes. */
export function RouteProgress({ nonce }: { nonce?: string }) {
  return (
    <NextTopLoader
      color="oklch(0.51 0.22 278)"
      height={3}
      showSpinner={false}
      crawlSpeed={150}
      speed={250}
      shadow="0 0 8px oklch(0.51 0.22 278 / 0.5)"
      zIndex={100}
      nonce={nonce}
    />
  );
}
