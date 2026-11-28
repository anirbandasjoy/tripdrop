import { LoadingRegion, PageHeaderSkeleton } from "@/components/skeletons/page-skeletons";
import { MemberRowsSkeleton } from "@/components/skeletons/photo-skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading people">
      <PageHeaderSkeleton actions={1} />
      <MemberRowsSkeleton />
    </LoadingRegion>
  );
}
