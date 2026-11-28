import type { PhotoDto } from "@/features/photos/types/photo-dto";

export interface DayGroup {
  key: string;
  label: string;
  photos: PhotoDto[];
}

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** "Today", "Yesterday", "Saturday", or "Sat, 22 Nov 2026" in the viewer's timezone. */
export function dayLabel(date: Date, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today.getTime() - day.getTime()) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) return new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(date);
  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);
}

/** Groups an already date-sorted list into consecutive days (order preserved). */
export function groupByDay(photos: PhotoDto[], now = new Date()): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const photo of photos) {
    const date = new Date(photo.uploadedAt);
    const key = dayKey(date);
    const last = groups.at(-1);
    if (last?.key === key) last.photos.push(photo);
    else groups.push({ key, label: dayLabel(date, now), photos: [photo] });
  }
  return groups;
}
