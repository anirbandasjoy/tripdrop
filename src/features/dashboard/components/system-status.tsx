import { AlertTriangle, CheckCircle2, CircleDashed } from "lucide-react";
import type { DashboardData } from "@/features/dashboard/services/dashboard-service";
import { formatDateTime } from "@/lib/utils/format";

/** Cleanup job health and recent failures — the operational part of the dashboard. */
export function SystemStatus({ data }: { data: DashboardData }) {
  const { cleanup } = data;
  const healthy = cleanup.lastRunOk !== false && cleanup.failedJobs === 0;
  const Icon = cleanup.lastRunAt === null ? CircleDashed : healthy ? CheckCircle2 : AlertTriangle;
  return (
    <section className="bg-card rounded-xl border p-4 sm:p-5" aria-labelledby="status-title">
      <h2 id="status-title" className="text-sm font-semibold">
        Automatic cleanup
      </h2>
      <div className="mt-3 flex items-start gap-3">
        <Icon className={healthy ? "text-primary mt-0.5 size-5" : "text-warning mt-0.5 size-5"} aria-hidden="true" />
        <div className="text-sm">
          <p className="font-medium">
            {cleanup.lastRunAt === null ? "Not run yet" : healthy ? "Healthy" : "Needs attention"}
          </p>
          <p className="text-muted-foreground">
            {cleanup.lastRunAt
              ? `Last run ${formatDateTime(cleanup.lastRunAt)} · ${cleanup.lastRunProcessed} removed`
              : "The cleanup job runs every 5 minutes once deployed."}
          </p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          { label: "Queued", value: cleanup.pendingJobs },
          { label: "Retrying", value: cleanup.failedJobs },
          { label: "Failed uploads (24 h)", value: data.failedUploads24h },
        ].map((item) => (
          <div key={item.label} className="bg-muted/60 rounded-lg px-2 py-2.5">
            <dt className="text-muted-foreground text-[11px] leading-tight">{item.label}</dt>
            <dd className="mt-0.5 text-base font-semibold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
