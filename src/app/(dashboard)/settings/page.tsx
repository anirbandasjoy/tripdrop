import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { getEnv } from "@/env";
import { SettingsView } from "@/features/settings/components/settings-view";
import { requireUserPage } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const admin = await requireUserPage();
  return (
    <>
      <PageHeader title="Settings" />
      <SettingsView
        name={admin.name}
        email={admin.email}
        sessionId={admin.sessionId}
        twoFactorEnabled={admin.twoFactorEnabled}
        retentionDays={getEnv().PHOTO_RETENTION_DAYS}
      />
    </>
  );
}
