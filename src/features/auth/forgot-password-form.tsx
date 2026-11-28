"use client";

import { ArrowLeft, Loader2, MailCheck, ShieldQuestion } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

const BackToSignIn = () => (
  <Button asChild variant="ghost" className="h-11 w-full">
    <Link href="/login">
      <ArrowLeft aria-hidden="true" /> Back to sign in
    </Link>
  </Button>
);

/** Request a reset link. Always shows the same confirmation, so it never reveals who has an account. */
export function ForgotPasswordForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (!emailEnabled) {
    return (
      <div className="space-y-4">
        <div className="bg-muted/60 flex gap-3 rounded-xl p-4 text-sm">
          <ShieldQuestion className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>Ask your trip organiser to reset it. They can set a new password for you from the People page.</p>
        </div>
        <BackToSignIn />
      </div>
    );
  }
  if (state === "sent") {
    return (
      <div className="space-y-4" role="status">
        <div className="bg-accent/60 flex gap-3 rounded-xl p-4 text-sm">
          <MailCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>
            If <span className="font-medium">{email}</span> belongs to a TripDrop account, a reset link is on its way.
            It works for 30 minutes. Check your spam folder too.
          </p>
        </div>
        <BackToSignIn />
      </div>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return;
    setState("sending");
    const { error } = await authClient.requestPasswordReset({
      email: email.trim().toLowerCase(),
      redirectTo: "/reset-password",
    });
    setState(error && error.status === 429 ? "error" : "sent");
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField
        id="reset-email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        autoFocus
      />
      {state === "error" && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
          Too many requests. Please wait a minute and try again.
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={state === "sending" || !email.trim()}>
        {state === "sending" && <Loader2 className="animate-spin" aria-hidden="true" />}
        Send reset link
      </Button>
      <BackToSignIn />
    </form>
  );
}
