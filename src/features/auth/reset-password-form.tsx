"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

/** Sets a new password from an emailed one-time token; all other sessions are revoked. */
export function ResetPasswordForm({ token }: { token: string | null }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <Button asChild className="h-11 w-full">
        <Link href="/forgot-password">Send a new link</Link>
      </Button>
    );
  }
  const tooShort = password.length < 12;
  const mismatch = confirm !== password;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (tooShort || mismatch) return;
    setPending(true);
    setError(null);
    const result = await authClient.resetPassword({ newPassword: password, token });
    setPending(false);
    if (result.error) {
      setError(
        result.error.status === 429
          ? "Too many attempts. Please wait a minute."
          : "This link has expired or was already used. Request a new one.",
      );
      return;
    }
    window.location.replace("/login?reset=1");
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField
        id="new-password"
        label="New password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={submitted && tooShort ? "Use at least 12 characters" : undefined}
        autoFocus
      />
      <TextField
        id="confirm-password"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={submitted && mismatch ? "Passwords do not match" : undefined}
      />
      {error && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
          {error}{" "}
          <Link href="/forgot-password" className="font-medium underline">
            Get a new link
          </Link>
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Save new password
      </Button>
    </form>
  );
}
