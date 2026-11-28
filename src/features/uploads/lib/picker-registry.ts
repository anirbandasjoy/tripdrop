"use client";

export type PickerKind = "files" | "folder" | "camera";

const inputs = new Map<PickerKind, HTMLInputElement>();

/** Hidden <input type=file> elements live once in the shell; any button can open them. */
export function registerPicker(kind: PickerKind, input: HTMLInputElement | null) {
  if (input) inputs.set(kind, input);
  else inputs.delete(kind);
}

export function openPicker(kind: PickerKind) {
  inputs.get(kind)?.click();
}
