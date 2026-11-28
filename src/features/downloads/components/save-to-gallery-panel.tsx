"use client";

import { Download, FileArchive, Images, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";
import { downloadSelectionZip } from "@/features/downloads/lib/client-download";
import { canShareFiles, downloadEach } from "@/features/downloads/lib/save-to-device";
import { SaveStatus } from "@/features/downloads/components/save-status";
import { useSaveToGallery } from "@/features/downloads/hooks/use-save-to-gallery";
import { useSaveStore } from "@/features/downloads/store/save-store";
import { errorMessage } from "@/lib/http/api-client";

/** Phone-friendly download: originals go straight to Photos/Gallery via the share sheet — no ZIP to unpack. */
export function SaveToGalleryPanel() {
  const request = useSaveStore((state) => state.request);
  const close = useSaveStore((state) => state.close);
  const state = useSaveToGallery(request?.selection ?? null);
  const files = state.phase === "ready" ? state.files : [];
  const shareable = files.length > 0 && canShareFiles(files);

  const save = async () => {
    try {
      if (shareable) await navigator.share({ files, title: request?.label });
      else await downloadEach(files);
      toast.success(
        shareable
          ? "Saved — check your Photos or Gallery app"
          : `${files.length} photo${files.length === 1 ? "" : "s"} downloaded`,
      );
      close();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Could not save photos", { description: errorMessage(error) });
    }
  };
  const zip = () => {
    if (request)
      void downloadSelectionZip(request.selection).then(close, (error: unknown) => toast.error(errorMessage(error)));
  };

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
            <Button className="h-12 text-base" onClick={save}>
              {shareable ? <Images aria-hidden="true" /> : <Download aria-hidden="true" />}
              Save {files.length} photo{files.length === 1 ? "" : "s"} to gallery
            </Button>
          )}
          {state.phase !== "ready" && state.phase !== "error" && state.phase !== "too-large" && (
            <Button className="h-12" disabled>
              <Loader2 className="animate-spin" aria-hidden="true" /> Preparing…
            </Button>
          )}
          <Button variant="outline" onClick={zip}>
            <FileArchive aria-hidden="true" /> Download as ZIP instead
          </Button>
        </>
      }
    >
      <SaveStatus state={state} shareable={shareable} />
    </ResponsivePanel>
  );
}
