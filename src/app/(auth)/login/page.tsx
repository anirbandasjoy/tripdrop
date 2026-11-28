import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BrandLockup } from "@/components/shared/brand-mark";
import { LoginForm } from "@/features/auth/login-form";
import { getOptionalUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; banned?: string }>;
}) {
  if (await getOptionalUser()) redirect("/dashboard");
  const { expired, banned } = await searchParams;
  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <BrandLockup tagline className="mb-10 justify-center" />
        <div className="bg-card rounded-2xl border p-6 shadow-xs sm:p-7">
          <h1 className="text-lg font-semibold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mt-1 mb-6 text-sm">Sign in to see and share your trip photos.</p>
          <LoginForm sessionExpired={expired === "1"} banned={banned === "1"} />
        </div>
        <p className="text-muted-foreground mt-6 text-center text-xs">
          Private by design. Photos are removed automatically after 7 days.
        </p>
      </div>
    </main>
  );
}
