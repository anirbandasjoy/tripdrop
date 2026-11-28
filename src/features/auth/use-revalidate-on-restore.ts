"use client";

import { useEffect } from "react";

/**
 * If the browser restores a signed-in page from its back/forward cache (e.g. Back after logout),
 * reload it so the server re-checks the session instead of showing stale private content.
 */
export function useRevalidateOnRestore() {
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
}
