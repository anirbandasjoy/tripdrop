"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** ISO timestamp → local YYYY-MM-DD for <input type="date">. */
function toDateInput(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local calendar day → ISO boundary (start or end of that day in the user's timezone). */
const toIso = (value: string, time: string) => (value ? new Date(`${value}T${time}`).toISOString() : null);

interface DateRangeProps {
  from?: string;
  to?: string;
  onChange: (patch: Record<string, string | null>) => void;
}

export function GalleryDateRange({ from, to, onChange }: DateRangeProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="from">Uploaded from</Label>
        <Input
          id="from"
          type="date"
          className="h-11"
          value={toDateInput(from)}
          onChange={(event) => onChange({ from: toIso(event.target.value, "00:00:00") })}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="to">Uploaded until</Label>
        <Input
          id="to"
          type="date"
          className="h-11"
          value={toDateInput(to)}
          onChange={(event) => onChange({ to: toIso(event.target.value, "23:59:59.999") })}
        />
      </div>
    </div>
  );
}
