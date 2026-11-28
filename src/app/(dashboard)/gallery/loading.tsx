import { LoadingRegion, PageHeaderSkeleton, ToolbarSkeleton } from "@/components/skeletons/page-skeletons";
import { GallerySectionsSkeleton } from "@/components/skeletons/photo-skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading photos">
      <PageHeaderSkeleton />
      <ToolbarSkeleton />
      <GallerySectionsSkeleton />
    </LoadingRegion>
  );
}
