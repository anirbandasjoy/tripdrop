import { cn } from "@/lib/utils";

/** TripDrop logo: a drop-shaped pin framing a horizon line. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M16 6.5c-3.9 0-7 3-7 6.9 0 4.9 5.3 10.2 6.4 11.3.3.3.9.3 1.2 0 1.1-1.1 6.4-6.4 6.4-11.3 0-3.9-3.1-6.9-7-6.9Z"
        className="fill-primary-foreground"
      />
      <path
        d="m11.8 15.6 2.6-2.7 1.9 1.9 1.4-1.3 2.5 2.1"
        fill="none"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary"
      />
    </svg>
  );
}

export function BrandLockup({ className, tagline = false }: { className?: string; tagline?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <div className="leading-tight">
        <p className="text-[15px] font-semibold tracking-tight">TripDrop</p>
        {tagline && <p className="text-muted-foreground text-xs">Capture. Share. Remember.</p>}
      </div>
    </div>
  );
}
