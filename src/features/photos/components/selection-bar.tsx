"use client";

import { CheckCheck, Download, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SelectionApi } from "@/features/photos/hooks/use-selection";

interface SelectionBarProps {
  selection: SelectionApi;
  total: number | null;
  zipPending: boolean;
  onDownload: () => void;
  onDelete: () => void;
}

/** Contextual action bar for multi-selection; sits above the mobile bottom navigation. */
export function SelectionBar({ selection, total, zipPending, onDownload, onDelete }: SelectionBarProps) {
  if (!selection.active) return null;
  const allSelected = total !== null && selection.count >= total;
  return (
    <div
      role="toolbar"
      aria-label="Selected photos"
      className="bg-popover fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-xl items-center gap-1 rounded-2xl border p-1.5 shadow-lg lg:bottom-6"
    >
      <Button variant="ghost" size="icon" onClick={selection.clear} aria-label="Clear selection">
        <X aria-hidden="true" />
      </Button>
      <p className="min-w-0 flex-1 truncate text-sm font-medium" aria-live="polite">
        {selection.count.toLocaleString()} selected
      </p>
      {!allSelected && total !== null && (
        <Button variant="ghost" onClick={selection.selectAll} className="px-2">
          <CheckCheck aria-hidden="true" />
          <span className="hidden sm:inline">Select all {total.toLocaleString()}</span>
          <span className="sm:hidden">All</span>
        </Button>
      )}
      <Button variant="secondary" onClick={onDownload} disabled={zipPending} aria-label="Download selected as ZIP">
        {zipPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
        <span className="hidden sm:inline">Download</span>
      </Button>
      <Button variant="destructive" onClick={onDelete} aria-label="Delete selected">
        <Trash2 aria-hidden="true" />
        <span className="hidden sm:inline">Delete</span>
      </Button>
    </div>
  );
}
