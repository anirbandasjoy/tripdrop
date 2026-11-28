import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/auth-card";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";
import { emailEnabled } from "@/lib/email/send-email";

export const metadata: Metadata = { title: "Forgot password" };
export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Forgot your password?" description="We'll email you a link to choose a new one.">
      <ForgotPasswordForm emailEnabled={emailEnabled()} />
    </AuthCard>
  );
}
