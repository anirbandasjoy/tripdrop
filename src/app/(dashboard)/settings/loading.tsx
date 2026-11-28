import { CardSkeleton, LoadingRegion, PageHeaderSkeleton } from "@/components/skeletons/page-skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading settings">
      <PageHeaderSkeleton subtitle={false} />
      <div className="grid max-w-3xl gap-4">
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
        <CardSkeleton lines={4} />
        <CardSkeleton lines={3} />
      </div>
    </LoadingRegion>
  );
}
