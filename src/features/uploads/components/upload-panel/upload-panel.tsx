"use client";

import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { UploadPanelHeader } from "@/features/uploads/components/upload-panel/upload-panel-header";
import { UploadRow } from "@/features/uploads/components/upload-panel/upload-row";
import { abortAllUploads } from "@/features/uploads/lib/upload-request";
import { computeUploadStats } from "@/features/uploads/lib/upload-stats";
import { useUploadStore } from "@/features/uploads/store/upload-store";

/** Persistent, Drive-style upload tray: bottom-right on desktop, above the tab bar on phones. */
export function UploadPanel() {
  const items = useUploadStore((state) => state.items);
  const panel = useUploadStore((state) => state.panel);
  const { setPanel, cancelPending, retryFailed, clearFinished } = useUploadStore.getState();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const stats = computeUploadStats(items, now);
  useEffect(() => {
    if (stats.active === 0) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [stats.active]);

  if (panel === "hidden" || items.length === 0) return null;
  const minimized = panel === "minimized";
  const cancelAll = () => {
    cancelPending();
    abortAllUploads();
  };
  const close = () => {
    if (stats.active > 0) return setConfirmCancel(true);
    clearFinished();
    setPanel("hidden");
  };

  return (
    <section
      aria-label="Uploads"
      className="bg-popover text-popover-foreground fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 overflow-hidden rounded-2xl border shadow-xl md:inset-x-auto md:right-6 md:bottom-6 md:w-[400px]"
    >
      <UploadPanelHeader
        stats={stats}
        minimized={minimized}
        onToggle={() => setPanel(minimized ? "open" : "minimized")}
        onClose={close}
      />
      {stats.active > 0 && (
        <div className="bg-muted h-1" aria-hidden="true">
          <div
            className="bg-primary h-full transition-[width] duration-300"
            style={{ width: `${stats.totalBytes ? (stats.sentBytes / stats.totalBytes) * 100 : 0}%` }}
          />
        </div>
      )}
      {!minimized && (
        <>
          <ul className="max-h-[min(45dvh,360px)] overflow-y-auto overscroll-contain py-1">
            {items.map((item) => (
              <UploadRow key={item.id} item={item} />
            ))}
          </ul>
          {(stats.active > 0 || stats.retryable > 0) && (
            <div className="flex justify-end gap-2 border-t px-3 py-2">
              {stats.retryable > 0 && (
                <Button variant="ghost" onClick={retryFailed}>
                  Retry failed ({stats.retryable})
                </Button>
              )}
              {stats.active > 0 && (
                <Button variant="ghost" onClick={() => setConfirmCancel(true)}>
                  Cancel all
                </Button>
              )}
            </div>
          )}
        </>
      )}
      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Cancel uploads?"
        description={`${stats.active} photo${stats.active === 1 ? " hasn't" : "s haven't"} finished uploading. Photos already uploaded are kept.`}
        confirmLabel="Cancel uploads"
        destructive
        onConfirm={() => {
          cancelAll();
          setConfirmCancel(false);
        }}
      />
    </section>
  );
}
