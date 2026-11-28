import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getEnv } from "@/env";
import { requireUserPage } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

/** Every page below is server-authorized here and again by each API endpoint it calls. */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const admin = await requireUserPage();
  const env = getEnv();
  const uploadConfig = {
    concurrency: env.UPLOAD_CONCURRENCY,
    maxSizeMb: env.MAX_UPLOAD_SIZE_MB,
    maxBatch: env.MAX_BATCH_UPLOAD_COUNT,
    maxVideoSizeMb: env.MAX_VIDEO_SIZE_MB,
    allowHeic: env.ALLOW_HEIC,
    allowVideo: env.ALLOW_VIDEO,
    directUpload: env.STORAGE_DRIVER === "cloudinary",
  };
  return (
    <AppShell
      user={{
        userId: admin.userId,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isSuperAdmin: admin.isSuperAdmin,
      }}
      uploadConfig={uploadConfig}
    >
      {children}
    </AppShell>
  );
}
