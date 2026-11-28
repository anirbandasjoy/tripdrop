"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { PhotoCard } from "@/features/photos/components/photo-card";
import { DayHeader } from "@/features/photos/components/photo-day-section";
import type { SelectionApi } from "@/features/photos/hooks/use-selection";
import { groupByDay } from "@/features/photos/lib/group-by-day";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { cn } from "@/lib/utils";

interface PhotoGridProps {
  photos: PhotoDto[];
  masonry: boolean;
  /** Group by upload day with sticky headers (date-sorted views). */
  grouped?: boolean;
  selection: SelectionApi;
  onOpen: (id: string) => void;
}

const GRID =
  "-mx-3 grid grid-cols-3 gap-0.5 sm:mx-0 sm:grid-cols-4 sm:gap-2 md:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8";
const MASONRY = "columns-2 gap-1.5 sm:columns-3 sm:gap-2 lg:columns-4 2xl:columns-6";

export function PhotoGrid({ photos, masonry, grouped = false, selection, onOpen }: PhotoGridProps) {
  if (grouped) {
    return (
      <div className="space-y-3">
        {groupByDay(photos).map((group) => (
          <section key={group.key} aria-label={group.label}>
            <DayHeader group={group} selection={selection} />
            <PhotoGrid photos={group.photos} masonry={masonry} selection={selection} onOpen={onOpen} />
          </section>
        ))}
      </div>
    );
  }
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
        <Skeleton key={index} className="aspect-square rounded-none sm:rounded-lg" />
      ))}
    </div>
  );
}
