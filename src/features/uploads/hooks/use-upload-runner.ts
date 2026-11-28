"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { uploadFile } from "@/features/uploads/lib/upload-file";
import { UploadRequestError } from "@/features/uploads/lib/upload-request";
import { useUploadStore } from "@/features/uploads/store/upload-store";

const REFRESH_EVERY_MS = 1500;

/**
 * Drains the upload queue with bounded concurrency. Every photo is an independent request,
 * so one failure never affects the rest. The gallery refreshes live as photos land.
 */
export function useUploadRunner(concurrency: number, direct: boolean) {
  const queryClient = useQueryClient();
  const items = useUploadStore((state) => state.items);
  const lastRefresh = useRef(0);
  const pendingRefresh = useRef<number | null>(null);

  useEffect(() => {
    const refresh = () => {
      pendingRefresh.current = null;
      lastRefresh.current = Date.now();
      void queryClient.invalidateQueries({ queryKey: ["photos"] });
      void queryClient.invalidateQueries({ queryKey: ["albums"] });
    };
    const scheduleRefresh = () => {
      if (pendingRefresh.current !== null) return;
      const wait = Math.max(0, REFRESH_EVERY_MS - (Date.now() - lastRefresh.current));
      pendingRefresh.current = window.setTimeout(refresh, wait);
    };
    // Read fresh state so a re-run of this effect never starts the same upload twice.
    const { items: current, update, setPanel } = useUploadStore.getState();
    const uploading = current.filter((item) => item.status === "uploading").length;
    const next = current.filter((item) => item.status === "queued").slice(0, Math.max(0, concurrency - uploading));
    for (const item of next) {
      update(item.id, { status: "uploading", progress: 0, error: null, startedAt: Date.now() });
      let reported = 0;
      uploadFile(direct, item.id, item.file, item.albumId, (ratio) => {
        if (ratio - reported < 0.01 && ratio < 1) return;
        reported = ratio;
        update(item.id, { progress: ratio });
      })
        .then((photo) => {
          update(item.id, { status: "done", progress: 1, photoId: photo.id });
          scheduleRefresh();
        })
        .catch((error: unknown) => {
          const cancelled = error instanceof UploadRequestError && error.cancelled;
          const message = error instanceof Error ? error.message : "Upload failed. Tap to retry.";
          const retryable = !(error instanceof UploadRequestError) || error.retryable;
          update(item.id, { status: cancelled ? "cancelled" : "failed", error: cancelled ? null : message, retryable });
          if (!cancelled) setPanel("open");
        });
    }
  }, [items, concurrency, direct, queryClient]);
}
