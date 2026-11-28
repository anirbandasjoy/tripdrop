"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";

/** Second sign-in step: a TOTP code from an authenticator app, or a one-time backup code. */
export function TwoFactorStep({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [useBackup, setUseBackup] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    const trimmed = code.trim();
    const result = useBackup
      ? await authClient.twoFactor.verifyBackupCode({ code: trimmed })
      : await authClient.twoFactor.verifyTotp({ code: trimmed });
    setPending(false);
    if (result.error) {
      setError("That code is not valid. Please try again.");
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="code">{useBackup ? "Backup code" : "Authentication code"}</Label>
        <Input
          id="code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="one-time-code"
          inputMode={useBackup ? "text" : "numeric"}
          maxLength={useBackup ? 32 : 6}
          className="h-11 text-center font-mono text-lg tracking-[0.3em]"
          autoFocus
        />
        <p className="text-muted-foreground text-xs">
          {useBackup ? "Enter one of your saved backup codes." : "Enter the 6-digit code from your authenticator app."}
        </p>
      </div>
      {error && (
        <p role="alert" className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
          {error}
        </p>
      )}
      <Button type="submit" className="h-11 w-full" disabled={pending || code.trim().length < 6}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Verify
      </Button>
      <div className="flex justify-between text-sm">
        <Button type="button" variant="link" className="px-0" onClick={onBack}>
          Back
        </Button>
        <Button type="button" variant="link" className="px-0" onClick={() => setUseBackup(!useBackup)}>
          {useBackup ? "Use authenticator app" : "Use a backup code"}
        </Button>
      </div>
    </form>
  );
}
