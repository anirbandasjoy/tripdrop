"use client";

import { useBrowserValue } from "@/components/shared/use-client-state";

const MOBILE_QUERY = "(max-width: 767px)";

/** True below the `md` breakpoint. Mobile uses bottom drawers; desktop uses side sheets. */
export function useIsMobile() {
  return useBrowserValue(
    (onChange) => {
      const query = window.matchMedia(MOBILE_QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(MOBILE_QUERY).matches,
    false,
  );
}
