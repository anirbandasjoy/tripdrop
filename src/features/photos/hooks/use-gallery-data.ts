"use client";

import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import { useInfiniteSentinel } from "@/features/photos/hooks/use-infinite-sentinel";
import { useOpenPhoto } from "@/features/photos/hooks/use-open-photo";
import { usePhotosQuery } from "@/features/photos/hooks/use-photos-query";
import type { ClientFilter } from "@/features/photos/lib/photo-api";
import { errorMessage } from "@/lib/http/api-client";

/** Infinite photo list + the photo opened via `?photo=` (closing it if it expired). */
export function useGalleryData(filter: ClientFilter, openPhotoId: string | null, closePhoto: () => void) {
  const query = usePhotosQuery(filter);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
  const sentinel = useInfiniteSentinel(loadMore, Boolean(hasNextPage));
  const open = useOpenPhoto(openPhotoId, query.photos);
  useEffect(() => {
    if (!open.error) return;
    toast.error(errorMessage(open.error));
    closePhoto();
  }, [open.error, closePhoto]);
  return { query, total: query.data?.pages[0]?.total ?? null, loadMore, sentinel, openPhoto: open.photo };
}
