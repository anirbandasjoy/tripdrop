import { LoadingRegion, PageHeaderSkeleton } from "@/components/skeletons/page-skeletons";
import { AlbumCardsSkeleton } from "@/components/skeletons/photo-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <LoadingRegion label="Loading albums">
      <PageHeaderSkeleton actions={1} />
      <Skeleton className="mb-5 h-10 max-w-md rounded-lg" />
      <AlbumCardsSkeleton />
    </LoadingRegion>
  );
}
