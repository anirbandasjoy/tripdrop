import { Check, Clock3, Play } from "lucide-react";
import { expiryInfo } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface SelectToggleProps {
  filename: string;
  selected: boolean;
  visible: boolean;
  onToggle: () => void;
}

/** Round checkbox in the card corner: visible on hover/focus, always while selecting. */
export function SelectToggle({ filename, selected, visible, onToggle }: SelectToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={selected ? `Deselect ${filename}` : `Select ${filename}`}
      className={cn(
        "absolute top-1 left-1 flex size-9 items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100",
        visible && "opacity-100",
      )}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full border-2 border-white bg-black/25 text-white shadow",
          selected && "border-primary bg-primary",
        )}
      >
        {selected && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
      </span>
    </button>
  );
}

/** Subtle warning chip shown only for photos expiring within 24 hours. */
export function ExpiryChip({ expiresAt }: { expiresAt: string }) {
  const expiry = expiryInfo(expiresAt);
  if (!expiry.soon) return null;
  return (
    <span className="bg-warning-soft/95 text-foreground pointer-events-none absolute right-1 bottom-1 flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium">
      <Clock3 className="text-warning size-3" aria-hidden="true" />
      {expiry.label.replace("Expires in ", "")}
    </span>
  );
}

export function formatDuration(seconds: number | null) {
  if (seconds === null || !Number.isFinite(seconds)) return "";
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

/** Play glyph + duration so videos are recognisable at a glance in the grid. */
export function VideoBadge({ durationSec }: { durationSec: number | null }) {
  return (
    <span className="pointer-events-none absolute top-1 right-1 flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white">
      <Play className="size-3 fill-current" aria-hidden="true" />
      {formatDuration(durationSec)}
      <span className="sr-only">Video</span>
    </span>
  );
}
