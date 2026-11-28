"use client";

import { CheckCircle2, Circle } from "lucide-react";
import type { SelectionApi } from "@/features/photos/hooks/use-selection";
import type { DayGroup } from "@/features/photos/lib/group-by-day";

/** Sticky day header: label, count, and one-tap select for the whole day. */
export function DayHeader({ group, selection }: { group: DayGroup; selection: SelectionApi }) {
  const ids = group.photos.map((photo) => photo.id);
  const allSelected = ids.every((id) => selection.isSelected(id));
  const Icon = allSelected ? CheckCircle2 : Circle;
  return (
    <div className="bg-background/90 sticky top-14 z-10 -mx-3 flex items-center justify-between px-3 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8">
      <h2 className="text-sm font-semibold">
        {group.label}
        <span className="text-muted-foreground ml-2 font-normal">{group.photos.length}</span>
      </h2>
      <button
        type="button"
        onClick={() => selection.setMany(ids, !allSelected)}
        className="text-muted-foreground hover:text-foreground -mr-2 flex h-9 items-center gap-1.5 rounded-full px-2 text-xs font-medium"
        aria-pressed={allSelected}
        aria-label={`${allSelected ? "Deselect" : "Select"} all from ${group.label}`}
      >
        <Icon className={allSelected ? "text-primary size-5" : "size-5"} aria-hidden="true" />
        <span className="hidden sm:inline">{allSelected ? "Selected" : "Select day"}</span>
      </button>
    </div>
  );
}
