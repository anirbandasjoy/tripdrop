"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { ChipGroup } from "@/components/shared/chip-group";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";
import { useAlbums } from "@/features/albums/hooks/use-albums";
import { GalleryDateRange } from "@/features/photos/components/gallery-date-range";
import { EXPIRY_OPTIONS, OWNER_OPTIONS, SORT_OPTIONS } from "@/features/photos/components/gallery-filter-options";
import type { ClientFilter } from "@/features/photos/lib/photo-api";

interface FilterSheetProps {
  filter: ClientFilter;
  lockedAlbum: boolean;
  onChange: (patch: Record<string, string | null>) => void;
}

/** Sort & filter panel: bottom drawer on phones, side sheet on desktop. */
export function GalleryFilterSheet({ filter, lockedAlbum, onChange }: FilterSheetProps) {
  const [open, setOpen] = useState(false);
  const albums = useAlbums();
  const activeCount = [
    !lockedAlbum && filter.albumId,
    filter.mine,
    filter.from,
    filter.to,
    filter.expiry !== "all",
  ].filter(Boolean).length;
  const albumOptions = [
    { value: "all", label: "All albums" },
    { value: "none", label: "Not in an album" },
    ...(albums.data ?? []).map((album) => ({ value: album.id, label: album.name })),
  ];
  const reset = () => onChange({ albumId: null, mine: null, from: null, to: null, expiry: null, sort: null });

  return (
    <>
      <Button variant="outline" aria-label="Sort and filter" onClick={() => setOpen(true)} className="h-10">
        <SlidersHorizontal aria-hidden="true" />
        <span className="hidden sm:inline">Filters</span>
        {activeCount > 0 && (
          <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-[11px]">{activeCount}</span>
        )}
      </Button>
      <ResponsivePanel
        open={open}
        onOpenChange={setOpen}
        title="Sort & filter"
        description="Narrow the gallery by album, upload date or expiration."
        className="space-y-5 py-4"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Show photos</Button>
            <Button variant="outline" onClick={reset}>
              Reset
            </Button>
          </>
        }
      >
        <ChipGroup
          label="Sort by"
          value={filter.sort ?? "newest"}
          options={SORT_OPTIONS}
          onChange={(value) => onChange({ sort: value === "newest" ? null : value })}
        />
        {!lockedAlbum && (
          <ChipGroup
            label="Album"
            value={filter.albumId ?? "all"}
            options={albumOptions}
            onChange={(value) => onChange({ albumId: value })}
          />
        )}
        <ChipGroup
          label="Uploaded by"
          value={filter.mine ? "1" : "all"}
          options={OWNER_OPTIONS}
          onChange={(value) => onChange({ mine: value === "1" ? "1" : null })}
        />
        <ChipGroup
          label="Expiration"
          value={filter.expiry ?? "all"}
          options={EXPIRY_OPTIONS}
          onChange={(value) => onChange({ expiry: value })}
        />
        <GalleryDateRange from={filter.from} to={filter.to} onChange={onChange} />
      </ResponsivePanel>
    </>
  );
}
