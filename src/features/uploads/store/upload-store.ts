"use client";

import { create } from "zustand";
import { createUploadItem, type PanelState, type UploadItem } from "@/features/uploads/store/upload-item";

export type { PanelState, UploadItem, UploadStatus } from "@/features/uploads/store/upload-item";

interface UploadState {
  items: UploadItem[];
  /** Destination chosen on the Upload page. */
  albumId: string | null;
  panel: PanelState;
  setAlbumId: (albumId: string | null) => void;
  setPanel: (panel: PanelState) => void;
  enqueue: (files: File[], albumId: string | null) => void;
  update: (id: string, patch: Partial<UploadItem>) => void;
  remove: (id: string) => void;
  retry: (id: string) => void;
  retryFailed: () => void;
  cancelPending: () => void;
  clearFinished: () => void;
  reset: () => void;
}

const revoke = (items: UploadItem[]) => items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
const requeue = (item: UploadItem): UploadItem => ({
  ...item,
  status: "queued",
  progress: 0,
  error: null,
  startedAt: null,
});

/**
 * In-memory upload queue (never persisted). Lives in the app shell, so uploads keep running
 * while the user browses — like a cloud-drive upload tray.
 */
export const useUploadStore = create<UploadState>((set, get) => ({
  items: [],
  albumId: null,
  panel: "hidden",
  setAlbumId: (albumId) => set({ albumId }),
  setPanel: (panel) => set({ panel }),
  enqueue: (files, albumId) =>
    set((state) => ({
      panel: "open",
      items: [...state.items, ...files.map((file) => createUploadItem(file, albumId))],
    })),
  update: (id, patch) =>
    set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) })),
  remove: (id) => {
    revoke(get().items.filter((item) => item.id === id));
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
  },
  retry: (id) => set((state) => ({ items: state.items.map((item) => (item.id === id ? requeue(item) : item)) })),
  retryFailed: () =>
    set((state) => ({
      items: state.items.map((item) =>
        (item.status === "failed" && item.retryable) || item.status === "cancelled" ? requeue(item) : item,
      ),
    })),
  cancelPending: () =>
    set((state) => ({
      items: state.items.map((item) => (item.status === "queued" ? { ...item, status: "cancelled" } : item)),
    })),
  clearFinished: () => {
    const finished = get().items.filter((item) => item.status !== "queued" && item.status !== "uploading");
    revoke(finished);
    set((state) => ({ items: state.items.filter((item) => !finished.includes(item)) }));
  },
  reset: () => {
    revoke(get().items);
    set({ items: [], albumId: null, panel: "hidden" });
  },
}));

export const isActive = (item: UploadItem) => item.status === "queued" || item.status === "uploading";
export const selectActiveCount = (state: UploadState) => state.items.filter(isActive).length;
