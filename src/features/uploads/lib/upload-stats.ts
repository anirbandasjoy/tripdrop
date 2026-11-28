import type { UploadItem } from "@/features/uploads/store/upload-store";

export interface UploadStats {
  total: number;
  done: number;
  failed: number;
  retryable: number;
  active: number;
  totalBytes: number;
  sentBytes: number;
  bytesPerSecond: number | null;
  secondsLeft: number | null;
}

/** Aggregate progress, throughput and ETA across the whole upload tray. */
export function computeUploadStats(items: UploadItem[], now = Date.now()): UploadStats {
  let sentBytes = 0;
  let totalBytes = 0;
  let remainingBytes = 0;
  let windowStart = Infinity;
  let windowBytes = 0;
  const counts = { done: 0, failed: 0, retryable: 0, active: 0 };
  for (const item of items) {
    if ((item.status === "failed" && item.retryable) || item.status === "cancelled") counts.retryable += 1;
    if (item.status === "cancelled") continue;
    const sent = item.status === "done" ? item.file.size : item.file.size * item.progress;
    totalBytes += item.file.size;
    sentBytes += sent;
    if (item.status === "done") counts.done += 1;
    if (item.status === "failed") counts.failed += 1;
    if (item.status === "queued" || item.status === "uploading") {
      counts.active += 1;
      remainingBytes += item.file.size - sent;
    }
    if (item.startedAt !== null && item.status !== "failed") {
      windowStart = Math.min(windowStart, item.startedAt);
      windowBytes += sent;
    }
  }
  const elapsed = (now - windowStart) / 1000;
  const bytesPerSecond = Number.isFinite(elapsed) && elapsed > 1 && windowBytes > 0 ? windowBytes / elapsed : null;
  const secondsLeft = bytesPerSecond && counts.active ? Math.ceil(remainingBytes / bytesPerSecond) : null;
  return { total: items.length, ...counts, totalBytes, sentBytes, bytesPerSecond, secondsLeft };
}

export function formatDuration(seconds: number) {
  if (seconds < 60) return `${Math.max(1, seconds)} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}
