"use client";

import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TwoFactorSetup } from "@/features/settings/components/two-factor-setup";
import { authClient } from "@/lib/auth/client";

/** Optional TOTP two-factor authentication (Better Auth two-factor plugin). */
export function TwoFactorCard({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [setup, setSetup] = useState<{ totpURI: string; backupCodes: string[] } | null>(null);

  const run = async () => {
    setPending(true);
    const result = enabled
      ? await authClient.twoFactor.disable({ password })
      : await authClient.twoFactor.enable({ password });
    setPending(false);
    if (result.error) return toast.error("Your password is incorrect.");
    setPassword("");
    if (enabled) {
      toast.success("Two-factor authentication turned off");
      router.refresh();
    } else if (result.data && "totpURI" in result.data) {
      setSetup({ totpURI: result.data.totpURI, backupCodes: result.data.backupCodes });
    }
  };

  if (setup)
    return (
      <TwoFactorSetup
        {...setup}
        onDone={() => {
          setSetup(null);
          router.refresh();
        }}
      />
    );

  return (
    <div className="max-w-md space-y-3">
      <p className="flex items-center gap-2 text-sm">
        <ShieldCheck className={enabled ? "text-primary size-4" : "text-muted-foreground size-4"} aria-hidden="true" />
        {enabled ? "Two-factor authentication is on." : "Two-factor authentication is off."}
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="tfa-password">Confirm with your password</Label>
        <Input
          id="tfa-password"
          type="password"
          autoComplete="current-password"
          className="h-11"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <Button variant={enabled ? "outline" : "default"} onClick={run} disabled={pending || !password}>
        {enabled ? "Turn off two-factor" : "Set up two-factor"}
      </Button>
    </div>
  );
}
