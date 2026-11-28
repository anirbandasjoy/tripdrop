const UNITS = ["B", "KB", "MB", "GB", "TB"];

export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value >= 10 || exponent === 0 ? Math.round(value) : value.toFixed(1)} ${UNITS[exponent]}`;
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(iso));
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

export interface ExpiryInfo {
  label: string;
  expired: boolean;
  soon: boolean;
}

/** "Expires in 6 days" / "Expires tomorrow" / "Expires in 3 hours" / "Expired". */
export function expiryInfo(expiresAtIso: string, now: number = Date.now()): ExpiryInfo {
  const remaining = new Date(expiresAtIso).getTime() - now;
  if (remaining <= 0) return { label: "Expired", expired: true, soon: true };
  const soon = remaining <= DAY;
  if (remaining < HOUR) {
    const minutes = Math.max(1, Math.round(remaining / 60_000));
    return { label: `Expires in ${minutes} minute${minutes === 1 ? "" : "s"}`, expired: false, soon };
  }
  if (remaining < DAY) {
    const hours = Math.round(remaining / HOUR);
    return { label: `Expires in ${hours} hour${hours === 1 ? "" : "s"}`, expired: false, soon };
  }
  const days = Math.floor(remaining / DAY);
  if (days === 1) return { label: "Expires tomorrow", expired: false, soon };
  return { label: `Expires in ${days} days`, expired: false, soon };
}
