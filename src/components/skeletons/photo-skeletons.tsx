import { Skeleton } from "@/components/ui/skeleton";

// Keep in sync with PhotoGrid's GRID classes so content replaces placeholders without shifting.
const GRID =
  "-mx-3 grid grid-cols-3 gap-0.5 sm:mx-0 sm:grid-cols-4 sm:gap-2 md:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8";

export function PhotoTilesSkeleton({ count = 18 }: { count?: number }) {
  return (
    <div className={GRID}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          className="aspect-square rounded-none sm:rounded-lg"
          style={{ animationDelay: `${(index % 6) * 60}ms` }}
        />
      ))}
    </div>
  );
}

/** Day header + tiles, matching the date-grouped gallery. */
export function GallerySectionsSkeleton() {
  return (
    <div className="space-y-3">
      {[12, 6].map((count, index) => (
        <section key={index}>
          <div className="flex items-center justify-between py-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="size-5 rounded-full" />
          </div>
          <PhotoTilesSkeleton count={count} />
        </section>
      ))}
    </div>
  );
}

const ALBUM_GRID = "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6";

/** Album cards: 4:3 cover, name and stats line. */
export function AlbumCardsSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={ALBUM_GRID}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[4/3] rounded-xl" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-1.5 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Member rows on the People page. */
export function MemberRowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="bg-card max-w-3xl divide-y rounded-2xl border">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="size-9 rounded-lg" />
        </div>
      ))}
    </div>
  );
}
