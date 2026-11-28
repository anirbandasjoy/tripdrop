import { LoadingRegion, PageHeaderSkeleton } from "@/components/skeletons/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the dashboard: quick actions, stat tiles, recent photos, activity and cleanup panels. */
export function DashboardSkeleton() {
  return (
    <LoadingRegion label="Loading dashboard">
      <PageHeaderSkeleton />
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="bg-card rounded-xl border p-4">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-3 h-7 w-14" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="bg-card rounded-xl border p-4 sm:p-5">
            <Skeleton className="h-4 w-36" />
            <div className="mt-4 grid grid-cols-4 gap-2">
              {Array.from({ length: 8 }, (_, index) => (
                <Skeleton key={index} className="aspect-square rounded-lg" />
              ))}
            </div>
          </div>
          <div className="bg-card rounded-xl border p-4 sm:p-5">
            <Skeleton className="h-4 w-40" />
            <div className="mt-4 flex h-32 items-end gap-2">
              {[40, 65, 30, 80, 55, 90, 45].map((height, index) => (
                <Skeleton
                  key={index}
                  className="flex-1 rounded-t-[4px] rounded-b-none"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}
