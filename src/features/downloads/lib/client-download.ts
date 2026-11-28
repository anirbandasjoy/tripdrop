"use client";

import type { SelectionInput } from "@/features/photos/schemas/gallery-query";
import { apiFetch } from "@/lib/http/api-client";

/** Lets the browser handle the download natively (streamed straight to disk). */
export function downloadOriginal(photoId: string) {
  const link = document.createElement("a");
  link.href = `/api/downloads/${photoId}`;
  link.download = "";
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

interface ZipCheck {
  count: number;
  totalBytes: number;
}

/**
 * Validates the archive first (limits, expiry) so errors appear as a toast, then submits a
 * native form POST so the ZIP streams directly into the browser's download manager.
 */
export async function downloadSelectionZip(selection: SelectionInput) {
  const check = await apiFetch<ZipCheck>("/api/downloads/batch?dryRun=1", {
    method: "POST",
    body: JSON.stringify(selection),
  });
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "/api/downloads/batch";
  form.style.display = "none";
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "selection";
  input.value = JSON.stringify(selection);
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  form.remove();
  return check;
}

export async function downloadAlbumZip(albumId: string) {
  const check = await apiFetch<ZipCheck>(`/api/albums/${albumId}/download?dryRun=1`);
  const link = document.createElement("a");
  link.href = `/api/albums/${albumId}/download`;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  return check;
}
