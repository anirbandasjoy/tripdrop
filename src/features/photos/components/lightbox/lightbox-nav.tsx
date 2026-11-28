"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_CLASS =
  "absolute top-1/2 hidden -translate-y-1/2 rounded-full bg-black/40 text-white hover:bg-black/60 hover:text-white md:flex";

/** Desktop previous/next buttons (mobile uses swipe). */
export function LightboxNav({
  hasPrev,
  hasNext,
  onGo,
}: {
  hasPrev: boolean;
  hasNext: boolean;
  onGo: (direction: 1 | -1) => void;
}) {
  return (
    <>
      {hasPrev && (
        <Button
          variant="ghost"
          size="icon-lg"
          onClick={() => onGo(-1)}
          aria-label="Previous photo"
          className={`${NAV_CLASS} left-2`}
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </Button>
      )}
      {hasNext && (
        <Button
          variant="ghost"
          size="icon-lg"
          onClick={() => onGo(1)}
          aria-label="Next photo"
          className={`${NAV_CLASS} right-2`}
        >
          <ChevronRight className="size-6" aria-hidden="true" />
        </Button>
      )}
    </>
  );
}
