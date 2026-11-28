import { BrandMark } from "@/components/shared/brand-mark";

/** App-level fallback (sign-in screens, redirects): calm brand mark instead of a fake layout. */
export default function Loading() {
  return (
    <div role="status" aria-busy="true" className="flex min-h-dvh items-center justify-center">
      <span className="sr-only">Loading TripDrop</span>
      <BrandMark className="size-12 animate-pulse" />
    </div>
  );
}
