import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";
import { getOptionalUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; banned?: string; reset?: string }>;
}) {
  if (await getOptionalUser()) redirect("/dashboard");
  const { expired, banned, reset } = await searchParams;
  return (
    <AuthCard title="Welcome back" description="Sign in to see and share your trip photos.">
      {reset === "1" && (
        <p role="status" className="bg-accent text-accent-foreground mb-4 rounded-lg px-3 py-2 text-sm">
          Password updated. Sign in with your new password.
        </p>
      )}
      <LoginForm sessionExpired={expired === "1"} banned={banned === "1"} />
    </AuthCard>
  );
}
