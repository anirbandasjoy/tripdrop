import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Screen-reader announcement shared by every page skeleton. */
export function LoadingRegion({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Mirrors PageHeader: title, optional subtitle and action buttons. */
export function PageHeaderSkeleton({ subtitle = true, actions = 0 }: { subtitle?: boolean; actions?: number }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 sm:mb-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-36 sm:h-8 sm:w-44" />
        {subtitle && <Skeleton className="hidden h-4 w-64 sm:block" />}
      </div>
      {actions > 0 && (
        <div className="flex gap-2">
          {Array.from({ length: actions }, (_, index) => (
            <Skeleton key={index} className={cn("h-9 rounded-lg", index === 0 ? "w-24" : "w-9")} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Mirrors the gallery toolbar: search field, filter button, (desktop) sort and layout toggle. */
export function ToolbarSkeleton() {
  return (
    <div className="mb-3 flex items-center gap-2 md:mb-4">
      <Skeleton className="h-11 flex-1 rounded-full md:h-10 md:rounded-lg" />
      <Skeleton className="size-10 shrink-0 rounded-lg md:w-24" />
      <Skeleton className="hidden h-10 w-[150px] rounded-lg md:block" />
      <Skeleton className="hidden h-10 w-[74px] rounded-lg sm:block" />
    </div>
  );
}

/** A titled card shell (settings sections, dashboard panels). */
export function CardSkeleton({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("bg-card rounded-2xl border p-4 sm:p-6", className)}>
      <Skeleton className="h-5 w-32" />
      <div className="mt-4 space-y-2.5">
        {Array.from({ length: lines }, (_, index) => (
          <Skeleton key={index} className={cn("h-4", index === lines - 1 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}
