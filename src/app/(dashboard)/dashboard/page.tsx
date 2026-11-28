import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { QuickActions } from "@/features/dashboard/components/quick-actions";
import { RecentPhotos } from "@/features/dashboard/components/recent-photos";
import { StatTiles } from "@/features/dashboard/components/stat-tiles";
import { SystemStatus } from "@/features/dashboard/components/system-status";
import { UploadActivity } from "@/features/dashboard/components/upload-activity";
import { getDashboard } from "@/features/dashboard/services/dashboard-service";
import { requireUserPage } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireUserPage();
  const data = await getDashboard();
  return (
    <>
      <PageHeader
        title={`Hi, ${admin.name.split(" ")[0] || "there"}`}
        description="Here is what is happening with your trip photos."
      />
      <div className="space-y-4">
        <QuickActions />
        <StatTiles data={data} />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <RecentPhotos photos={data.recentPhotos} />
          <div className="grid gap-4">
            <UploadActivity activity={data.activity} />
            {admin.isSuperAdmin && <SystemStatus data={data} />}
          </div>
        </div>
      </div>
    </>
  );
}
