import { LoadingRegion, PageHeaderSkeleton } from "@/components/skeletons/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading upload">
      <PageHeaderSkeleton />
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-end gap-2">
          <Skeleton className="h-11 flex-1 rounded-lg" />
          <Skeleton className="h-11 w-32 rounded-lg" />
        </div>
        <div className="flex flex-col items-center rounded-3xl border-2 border-dashed px-5 py-10 md:py-14">
          <Skeleton className="size-16 rounded-3xl" />
          <Skeleton className="mt-4 h-5 w-48" />
          <Skeleton className="mt-2 h-4 w-40" />
          <div className="mt-6 grid w-full max-w-md gap-2 sm:grid-cols-2">
            <Skeleton className="h-12 rounded-xl" />
            <Skeleton className="h-12 rounded-xl" />
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}
