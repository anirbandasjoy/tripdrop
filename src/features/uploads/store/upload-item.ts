export type UploadStatus = "queued" | "uploading" | "done" | "failed" | "cancelled";
export type PanelState = "hidden" | "open" | "minimized";

export interface UploadItem {
  id: string;
  file: File;
  previewUrl: string;
  status: UploadStatus;
  progress: number;
  error: string | null;
  /** False when retrying cannot help (invalid type, too large). */
  retryable: boolean;
  albumId: string | null;
  photoId: string | null;
  startedAt: number | null;
}

export function createUploadItem(file: File, albumId: string | null): UploadItem {
  return {
    id: crypto.randomUUID(),
    file,
    previewUrl: URL.createObjectURL(file),
    status: "queued",
    progress: 0,
    error: null,
    retryable: true,
    albumId,
    photoId: null,
    startedAt: null,
  };
}
