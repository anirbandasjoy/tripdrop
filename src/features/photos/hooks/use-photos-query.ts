"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchPhotoPage, type ClientFilter } from "@/features/photos/lib/photo-api";

export const photosKey = (filter: ClientFilter) => ["photos", "list", filter] as const;

export function usePhotosQuery(filter: ClientFilter) {
  const query = useInfiniteQuery({
    queryKey: photosKey(filter),
    queryFn: ({ pageParam, signal }) => fetchPhotoPage(filter, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  const photos = query.data?.pages.flatMap((page) => page.items) ?? [];
  return { ...query, photos };
}
