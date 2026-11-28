"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/client";

interface SetupProps {
  totpURI: string;
  backupCodes: string[];
  onDone: () => void;
}

/** Scan → verify → save backup codes. 2FA only activates after a valid code is verified. */
export function TwoFactorSetup({ totpURI, backupCodes, onDone }: SetupProps) {
  const [qr, setQr] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const secret = new URL(totpURI).searchParams.get("secret");
  useEffect(() => {
    void QRCode.toDataURL(totpURI, { margin: 1, width: 200 }).then(setQr);
  }, [totpURI]);

  const verify = async () => {
    setPending(true);
    const { error } = await authClient.twoFactor.verifyTotp({ code: code.trim() });
    setPending(false);
    if (error) return toast.error("That code is not valid. Please try again.");
    toast.success("Two-factor authentication is on");
    onDone();
  };

  return (
    <div className="grid max-w-2xl gap-5 md:grid-cols-[200px_1fr]">
      {qr ? (
        // eslint-disable-next-line @next/next/no-img-element -- generated data URL
        <img src={qr} alt="QR code for your authenticator app" className="size-[200px] rounded-lg bg-white p-1" />
      ) : (
        <div className="bg-muted size-[200px] rounded-lg" />
      )}
      <div className="space-y-3 text-sm">
        <p>Scan the QR code with an authenticator app, or enter this key manually:</p>
        <p className="bg-muted rounded-md px-2 py-1.5 font-mono text-xs break-all">{secret}</p>
        <div className="space-y-1.5">
          <Label htmlFor="setup-code">6-digit code</Label>
          <Input
            id="setup-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="h-11 max-w-40 font-mono tracking-widest"
          />
        </div>
        <Button onClick={verify} disabled={pending || code.trim().length !== 6}>
          Verify and turn on
        </Button>
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer font-medium">Backup codes — save these somewhere safe</summary>
          <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-xs">
            {backupCodes.map((backup) => (
              <li key={backup}>{backup}</li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
