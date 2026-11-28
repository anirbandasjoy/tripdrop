"use client";

import { Download, FileArchive, Images, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";
import { SaveStatus } from "@/features/downloads/components/save-status";
import { useSaveToGallery } from "@/features/downloads/hooks/use-save-to-gallery";
import { downloadSelectionZip } from "@/features/downloads/lib/client-download";
import {
  canShareFiles,
  deviceSaveMode,
  downloadEach,
  nativeDownloadAll,
} from "@/features/downloads/lib/save-to-device";
import { useSaveStore } from "@/features/downloads/store/save-store";
import { errorMessage } from "@/lib/http/api-client";

const plural = (count: number) => `${count} photo${count === 1 ? "" : "s"}`;

/** Phone download: originals go straight into Photos (iPhone) or Gallery (Android). No ZIP to unpack. */
export function SaveToGalleryPanel() {
  const request = useSaveStore((state) => state.request);
  const close = useSaveStore((state) => state.close);
  const mode = deviceSaveMode() ?? "ios-share";
  const state = useSaveToGallery(request?.selection ?? null, mode);
  const [downloaded, setDownloaded] = useState<number | null>(null);
  const files = state.phase === "ready" ? state.files : [];
  const shareable = files.length > 0 && canShareFiles(files);

  const share = async () => {
    try {
      if (shareable) await navigator.share({ files, title: request?.label });
      else await downloadEach(files);
      toast.success(shareable ? "Saved — open the Photos app" : `${plural(files.length)} downloaded`);
      close();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not save photos", { description: errorMessage(error) });
    }
  };
  const download = async (ids: string[]) => {
    setDownloaded(0);
    await nativeDownloadAll(ids, setDownloaded);
    toast.success(`${plural(ids.length)} saved to your phone`, {
      description: "Open Gallery or Google Photos → Download.",
    });
    setDownloaded(null);
    close();
  };
  const zip = () => {
    if (request)
      void downloadSelectionZip(request.selection).then(close, (error: unknown) => toast.error(errorMessage(error)));
  };
  const busy = state.phase === "resolving" || state.phase === "fetching";

  return (
    <ResponsivePanel
      open={request !== null}
      onOpenChange={(open) => !open && close()}
      title="Save to your phone"
      description={request ? `${request.label} · full original quality` : undefined}
      className="space-y-4 py-4"
      footer={
        <>
          {state.phase === "ready" && (
            <Button className="h-12 text-base" onClick={share}>
              <Images aria-hidden="true" /> Save {plural(files.length)} to Photos
            </Button>
          )}
          {state.phase === "ready-download" && (
            <Button className="h-12 text-base" onClick={() => download(state.ids)} disabled={downloaded !== null}>
              {downloaded !== null ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Download aria-hidden="true" />
              )}
              {downloaded !== null
                ? `Saving ${downloaded} of ${state.ids.length}…`
                : `Save ${plural(state.ids.length)} to Gallery`}
            </Button>
          )}
          {busy && (
            <Button className="h-12" disabled>
              <Loader2 className="animate-spin" aria-hidden="true" /> Preparing…
            </Button>
          )}
          {state.phase === "too-large" && (
            <Button variant="outline" onClick={zip}>
              <FileArchive aria-hidden="true" /> Download as ZIP instead
            </Button>
          )}
        </>
      }
    >
      <SaveStatus state={state} shareable={shareable} />
    </ResponsivePanel>
  );
}
