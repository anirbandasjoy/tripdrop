"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { BrandLockup } from "@/components/shared/brand-mark";
import { useRevalidateOnRestore } from "@/features/auth/use-revalidate-on-restore";
import { CurrentUserProvider, type CurrentUser } from "@/features/auth/current-user";
import { SaveToGalleryPanel } from "@/features/downloads/components/save-to-gallery-panel";
import { UploadManager } from "@/features/uploads/components/upload-manager";
import { UploadConfigProvider, type UploadConfig } from "@/features/uploads/upload-config";

interface AppShellProps {
  children: ReactNode;
  user: CurrentUser;
  uploadConfig: UploadConfig;
}

export function AppShell({ children, user, uploadConfig }: AppShellProps) {
  useRevalidateOnRestore();
  const initial = (user.name || user.email).charAt(0).toUpperCase();
  return (
    <CurrentUserProvider value={user}>
      <UploadConfigProvider value={uploadConfig}>
        <div className="flex min-h-dvh">
          <a
            href="#main"
            className="bg-background sr-only z-50 rounded-md px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
          >
            Skip to content
          </a>
          <Suspense>
            <AppSidebar />
          </Suspense>
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="bg-background/95 pt-safe sticky top-0 z-30 border-b backdrop-blur lg:hidden">
              <div className="flex h-14 items-center justify-between">
                <Link href="/dashboard" className="px-4" aria-label="TripDrop home">
                  <BrandLockup />
                </Link>
                <Link
                  href="/settings"
                  aria-label="Account settings"
                  className="mr-2 flex size-11 items-center justify-center"
                >
                  <span className="bg-accent text-accent-foreground flex size-8 items-center justify-center rounded-full text-sm font-semibold">
                    {initial}
                  </span>
                </Link>
              </div>
            </header>
            <main
              id="main"
              className="mx-auto w-full max-w-[1600px] flex-1 px-3 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:pt-8 lg:pb-10"
            >
              {children}
            </main>
          </div>
          <Suspense>
            <BottomNav />
          </Suspense>
          <Suspense>
            <UploadManager />
          </Suspense>
          <SaveToGalleryPanel />
        </div>
      </UploadConfigProvider>
    </CurrentUserProvider>
  );
}
