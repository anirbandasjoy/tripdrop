"use client";

import { Progress } from "@/components/ui/progress";
import type { SaveState } from "@/features/downloads/hooks/use-save-to-gallery";
import { MOBILE_SAVE_MAX_PHOTOS } from "@/features/downloads/lib/save-to-device";
import { formatBytes } from "@/lib/utils/format";

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

/** Body of the save-to-gallery panel for each phase. */
export function SaveStatus({ state, shareable }: { state: SaveState; shareable: boolean }) {
  if (state.phase === "resolving") return <p className="text-muted-foreground text-sm">Finding your photos…</p>;
  if (state.phase === "error") return <p className="text-destructive text-sm">{state.message}</p>;
  if (state.phase === "too-large") {
    return (
      <p className="text-sm">
        {plural(state.count, "photo")} ({formatBytes(state.total)}) is too many to save at once on a phone. Select up to{" "}
        {MOBILE_SAVE_MAX_PHOTOS} photos, or download a ZIP.
      </p>
    );
  }
  if (state.phase === "fetching") {
    return (
      <div className="space-y-2" aria-live="polite">
        <p className="text-sm font-medium">Preparing {plural(state.count, "photo")}…</p>
        <Progress value={state.total ? (state.loaded / state.total) * 100 : 0} aria-label="Preparing photos" />
        <p className="text-muted-foreground text-xs">
          {formatBytes(state.loaded)} of {formatBytes(state.total)}
        </p>
      </div>
    );
  }
  if (state.phase === "ready-download") {
    return (
      <div className="bg-accent/60 rounded-xl p-4 text-sm">
        <p className="font-medium">
          Ready — {plural(state.ids.length, "photo")}, {formatBytes(state.total)}
        </p>
        <p className="text-muted-foreground mt-1">
          They save to your phone&apos;s <b>Download</b> folder and show up in Gallery and Google Photos. If Chrome asks
          to allow multiple downloads, tap <b>Allow</b>.
        </p>
      </div>
    );
  }
  const count = state.files.length;
  const hint = !shareable
    ? "Each photo downloads separately and appears in your Downloads and Gallery."
    : isIos()
      ? `Tap the button, then choose “Save ${count === 1 ? "Image" : `${count} Images`}” to add ${count === 1 ? "it" : "them"} to Photos.`
      : "Tap the button, then choose Gallery, Google Photos or “Save to device”.";
  return (
    <div className="bg-accent/60 rounded-xl p-4 text-sm">
      <p className="font-medium">
        Ready — {plural(count, "photo")}, {formatBytes(state.total)}
      </p>
      <p className="text-muted-foreground mt-1">{hint}</p>
    </div>
  );
}
