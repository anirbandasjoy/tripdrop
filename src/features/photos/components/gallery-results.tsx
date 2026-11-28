"use client";

import type { ComponentProps } from "react";
import { GalleryEmpty, GalleryError } from "@/features/photos/components/gallery-states";
import { GallerySectionsSkeleton, PhotoTilesSkeleton } from "@/components/skeletons/photo-skeletons";
import { PhotoGrid } from "@/features/photos/components/photo-grid";
import type { usePhotosQuery } from "@/features/photos/hooks/use-photos-query";
import type { SelectionApi } from "@/features/photos/hooks/use-selection";

interface GalleryResultsProps {
  query: ReturnType<typeof usePhotosQuery>;
  masonry: boolean;
  grouped: boolean;
  selection: SelectionApi;
  emptyProps: ComponentProps<typeof GalleryEmpty>;
  onOpen: (id: string) => void;
}

/** Loading, error, empty and populated states of the gallery body. */
export function GalleryResults({ query, masonry, grouped, selection, emptyProps, onOpen }: GalleryResultsProps) {
  if (query.isPending) return grouped ? <GallerySectionsSkeleton /> : <PhotoTilesSkeleton />;
  if (query.isError) return <GalleryError error={query.error} onRetry={() => query.refetch()} />;
  if (query.photos.length === 0) return <GalleryEmpty {...emptyProps} />;
  return <PhotoGrid photos={query.photos} masonry={masonry} grouped={grouped} selection={selection} onOpen={onOpen} />;
}
