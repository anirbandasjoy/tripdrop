"use client";

import { create } from "zustand";
import type { SelectionInput } from "@/features/photos/schemas/gallery-query";

interface SaveRequest {
  selection: SelectionInput;
  label: string;
}

interface SaveState {
  request: SaveRequest | null;
  open: (selection: SelectionInput, label: string) => void;
  close: () => void;
}

/** Opens the save-to-gallery panel from anywhere (gallery selection, viewer, album). */
export const useSaveStore = create<SaveState>((set) => ({
  request: null,
  open: (selection, label) => set({ request: { selection, label } }),
  close: () => set({ request: null }),
}));
