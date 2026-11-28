import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/auth-card";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  const valid = Boolean(token) && !error;
  return (
    <AuthCard
      title={valid ? "Choose a new password" : "Link expired"}
      description={
        valid
          ? "Use at least 12 characters. You'll be signed out on other devices."
          : "This reset link is invalid, already used, or older than 30 minutes."
      }
    >
      <ResetPasswordForm token={valid ? (token ?? null) : null} />
    </AuthCard>
  );
}
