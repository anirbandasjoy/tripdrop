import { AppError } from "@/lib/errors/app-error";

let active = 0;

/** Caps concurrent ZIP streams per process; returns an idempotent release function. */
export function acquireZipSlot(max: number) {
  if (active >= max) {
    throw new AppError("RATE_LIMITED", "Another archive is being prepared. Please try again in a moment.");
  }
  active += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    active -= 1;
  };
}
