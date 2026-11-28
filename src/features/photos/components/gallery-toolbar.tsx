"use client";

import { Grid3x3, LayoutDashboard, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/components/shared/use-debounced-value";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SORT_OPTIONS } from "@/features/photos/components/gallery-filter-options";
import { GalleryFilterSheet } from "@/features/photos/components/gallery-filter-sheet";
import type { GalleryLayout } from "@/features/photos/hooks/use-gallery-filters";
import type { ClientFilter } from "@/features/photos/lib/photo-api";

interface ToolbarProps {
  filter: ClientFilter;
  layout: GalleryLayout;
  lockedAlbum: boolean;
  onChange: (patch: Record<string, string | null>) => void;
}

export function GalleryToolbar({ filter, layout, lockedAlbum, onChange }: ToolbarProps) {
  const [search, setSearch] = useState(filter.q ?? "");
  const debounced = useDebouncedValue(search, 350);
  useEffect(() => {
    if ((filter.q ?? "") !== debounced) onChange({ q: debounced || null });
  }, [debounced, filter.q, onChange]);

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative min-w-0 flex-1 basis-full md:basis-64">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by filename"
          aria-label="Search by filename"
          enterKeyHint="search"
          className="h-11 rounded-full pl-9 text-base md:h-10 md:rounded-lg md:text-sm"
        />
        {search && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-1/2 right-1 -translate-y-1/2 rounded-full"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            <X aria-hidden="true" />
          </Button>
        )}
      </div>
      <GalleryFilterSheet filter={filter} lockedAlbum={lockedAlbum} onChange={onChange} />
      <Select
        value={filter.sort ?? "newest"}
        onValueChange={(value) => onChange({ sort: value === "newest" ? null : value })}
      >
        <SelectTrigger className="hidden h-10 w-[150px] md:flex" aria-label="Sort photos">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="ml-auto flex rounded-lg border p-0.5" role="group" aria-label="Layout">
        <Button
          variant={layout === "grid" ? "secondary" : "ghost"}
          size="icon-sm"
          aria-pressed={layout === "grid"}
          aria-label="Grid view"
          onClick={() => onChange({ view: null })}
        >
          <Grid3x3 aria-hidden="true" />
        </Button>
        <Button
          variant={layout === "masonry" ? "secondary" : "ghost"}
          size="icon-sm"
          aria-pressed={layout === "masonry"}
          aria-label="Masonry view"
          onClick={() => onChange({ view: "masonry" })}
        >
          <LayoutDashboard aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
