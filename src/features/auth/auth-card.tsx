import type { ReactNode } from "react";
import { BrandLockup } from "@/components/shared/brand-mark";

/** Shared frame for sign-in, forgot-password and reset-password screens. */
export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <BrandLockup tagline className="mb-10 justify-center" />
        <div className="bg-card rounded-2xl border p-6 shadow-xs sm:p-7">
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-1 mb-6 text-sm">{description}</p>
          {children}
        </div>
        <p className="text-muted-foreground mt-6 text-center text-xs">
          Private by design. Photos are removed automatically after 7 days.
        </p>
      </div>
    </main>
  );
}
