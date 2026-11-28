import type { DashboardData } from "@/features/dashboard/services/dashboard-service";

const dayLabel = (day: string) =>
  new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

/** Single-series bar chart of uploads per day (UTC) for the last 7 days. */
export function UploadActivity({ activity }: { activity: DashboardData["activity"] }) {
  const max = Math.max(1, ...activity.map((entry) => entry.count));
  const total = activity.reduce((sum, entry) => sum + entry.count, 0);
  return (
    <section className="bg-card rounded-xl border p-4 sm:p-5" aria-labelledby="activity-title">
      <div className="flex items-baseline justify-between">
        <h2 id="activity-title" className="text-sm font-semibold">
          Uploads, last 7 days
        </h2>
        <span className="text-muted-foreground text-sm tabular-nums">{total.toLocaleString()} total</span>
      </div>
      <div className="border-border mt-4 flex h-32 items-end gap-2 border-b" aria-hidden="true">
        {activity.map((entry) => (
          <div key={entry.day} className="group relative flex h-full flex-1 items-end justify-center">
            <div
              className="bg-primary w-full max-w-7 rounded-t-[4px] transition-opacity group-hover:opacity-80"
              style={{ height: `${Math.max(entry.count ? 4 : 0, (entry.count / max) * 100)}%` }}
            />
            <span className="bg-popover text-popover-foreground pointer-events-none absolute -top-7 rounded-md border px-2 py-0.5 text-xs whitespace-nowrap opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
              {entry.count} on {dayLabel(entry.day)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2" aria-hidden="true">
        {activity.map((entry) => (
          <span key={entry.day} className="text-muted-foreground flex-1 text-center text-[11px]">
            {dayLabel(entry.day)}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Uploads per day</caption>
        <tbody>
          {activity.map((entry) => (
            <tr key={entry.day}>
              <th scope="row">{entry.day}</th>
              <td>{entry.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
