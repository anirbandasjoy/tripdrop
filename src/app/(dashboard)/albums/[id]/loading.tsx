import { LoadingRegion, PageHeaderSkeleton, ToolbarSkeleton } from "@/components/skeletons/page-skeletons";
import { GallerySectionsSkeleton } from "@/components/skeletons/photo-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading album">
      <Skeleton className="mb-3 h-5 w-20" />
      <PageHeaderSkeleton actions={3} />
      <ToolbarSkeleton />
      <GallerySectionsSkeleton />
    </LoadingRegion>
  );
}
