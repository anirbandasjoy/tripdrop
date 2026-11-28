"use client";

import { useEffect, useState } from "react";
import {
  type DeviceSaveMode,
  fetchOriginals,
  MOBILE_SAVE_MAX_BYTES,
  MOBILE_SAVE_MAX_PHOTOS,
} from "@/features/downloads/lib/save-to-device";
import type { SelectionInput } from "@/features/photos/schemas/gallery-query";
import type { PhotoDto } from "@/features/photos/types/photo-dto";
import { apiFetch, errorMessage } from "@/lib/http/api-client";

export type SaveState =
  | { phase: "resolving" }
  | { phase: "fetching"; count: number; loaded: number; total: number }
  | { phase: "ready"; files: File[]; total: number }
  | { phase: "ready-download"; ids: string[]; total: number }
  | { phase: "too-large"; count: number; total: number }
  | { phase: "error"; message: string };

/** Resolves a selection and pulls the untouched originals into memory, ready for the share sheet. */
export function useSaveToGallery(selection: SelectionInput | null, mode: DeviceSaveMode) {
  const [state, setState] = useState<SaveState>({ phase: "resolving" });
  useEffect(() => {
    if (!selection) return;
    const controller = new AbortController();
    const run = async () => {
      setState({ phase: "resolving" });
      const { items, totalBytes } = await apiFetch<{ items: PhotoDto[]; totalBytes: number }>("/api/photos/resolve", {
        method: "POST",
        body: JSON.stringify(selection),
        signal: controller.signal,
      });
      if (items.length === 0) return setState({ phase: "error", message: "There are no available photos to save." });
      // Android: the browser's download manager streams originals straight to disk (no memory cap).
      if (mode === "native-download")
        return setState({ phase: "ready-download", ids: items.map((item) => item.id), total: totalBytes });
      if (items.length > MOBILE_SAVE_MAX_PHOTOS || totalBytes > MOBILE_SAVE_MAX_BYTES) {
        return setState({ phase: "too-large", count: items.length, total: totalBytes });
      }
      setState({ phase: "fetching", count: items.length, loaded: 0, total: totalBytes });
      const files = await fetchOriginals(
        items,
        (loaded) => setState({ phase: "fetching", count: items.length, loaded, total: totalBytes }),
        controller.signal,
      );
      setState({ phase: "ready", files, total: totalBytes });
    };
    run().catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setState({
        phase: "error",
        message: error instanceof Error && !("status" in error) ? error.message : errorMessage(error),
      });
    });
    return () => controller.abort();
  }, [selection, mode]);
  return state;
}
