"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { PhotoCard } from "@/features/photos/components/photo-card";
import type { SelectionApi } from "@/features/photos/hooks/use-selection";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { cn } from "@/lib/utils";

interface PhotoGridProps {
  photos: PhotoDto[];
  masonry: boolean;
  selection: SelectionApi;
  onOpen: (id: string) => void;
}

const GRID = "grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-2 md:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8";
const MASONRY = "columns-2 gap-1.5 sm:columns-3 sm:gap-2 lg:columns-4 2xl:columns-6";

export function PhotoGrid({ photos, masonry, selection, onOpen }: PhotoGridProps) {
  return (
    <ul className={masonry ? MASONRY : GRID} aria-label="Photos">
      {photos.map((photo) => (
        <li key={photo.id} className={cn(masonry && "break-inside-avoid")}>
          <PhotoCard
            photo={photo}
            masonry={masonry}
            selected={selection.isSelected(photo.id)}
            selecting={selection.active}
            onOpen={onOpen}
            onToggle={selection.toggle}
          />
        </li>
      ))}
    </ul>
  );
}

export function PhotoGridSkeleton({ count = 18 }: { count?: number }) {
  return (
    <div className={GRID} aria-busy="true" aria-label="Loading photos">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="aspect-square rounded-md sm:rounded-lg" />
      ))}
    </div>
  );
}
