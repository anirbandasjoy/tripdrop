"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration, type UploadStats } from "@/features/uploads/lib/upload-stats";
import { formatBytes } from "@/lib/utils/format";

interface HeaderProps {
  stats: UploadStats;
  minimized: boolean;
  onToggle: () => void;
  onClose: () => void;
}

function headline(stats: UploadStats) {
  if (stats.active > 0) return `Uploading ${stats.active} item${stats.active === 1 ? "" : "s"}`;
  if (stats.failed > 0) return `${stats.failed} upload${stats.failed === 1 ? "" : "s"} failed`;
  return `${stats.done} upload${stats.done === 1 ? "" : "s"} complete`;
}

function subline(stats: UploadStats) {
  if (stats.active === 0) return `${stats.done} of ${stats.total} uploaded · ${formatBytes(stats.sentBytes)}`;
  if (stats.secondsLeft === null || !stats.bytesPerSecond) return "Starting…";
  return `${formatDuration(stats.secondsLeft)} left · ${formatBytes(stats.bytesPerSecond)}/s`;
}

/** Tray header: what's happening, time left and speed, plus minimize/close. */
export function UploadPanelHeader({ stats, minimized, onToggle, onClose }: HeaderProps) {
  return (
    <div className="bg-muted/70 flex items-center gap-2 py-2 pr-2 pl-4">
      <button type="button" onClick={onToggle} className="min-w-0 flex-1 text-left" aria-expanded={!minimized}>
        <span className="block truncate text-sm font-semibold" aria-live="polite">
          {headline(stats)}
        </span>
        <span className="text-muted-foreground block truncate text-xs">{subline(stats)}</span>
      </button>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        onClick={onToggle}
        aria-label={minimized ? "Expand uploads" : "Minimize uploads"}
      >
        {minimized ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
      </Button>
      <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose} aria-label="Close uploads">
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}
