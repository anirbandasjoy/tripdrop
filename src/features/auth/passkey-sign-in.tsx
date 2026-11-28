"use client";

import { Fingerprint, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

/**
 * Passkey sign-in: an explicit button, plus browser autofill (conditional UI) so supported
 * devices offer saved passkeys directly in the email field.
 */
export function PasskeySignIn({ onError }: { onError: (message: string) => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const finish = () => {
    router.replace("/dashboard");
    router.refresh();
  };

  useEffect(() => {
    let cancelled = false;
    const available = window.PublicKeyCredential?.isConditionalMediationAvailable?.();
    void available?.then((supported) => {
      if (!supported || cancelled) return;
      void authClient.signIn.passkey({ autoFill: true }).then((result) => {
        if (!cancelled && result && !result.error) finish();
      });
    });
    return () => {
      cancelled = true;
    };
    // Run once on mount; the autofill request stays pending until the user picks a passkey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn = async () => {
    setPending(true);
    const result = await authClient.signIn.passkey();
    setPending(false);
    if (result?.error) {
      onError(
        result.error.message?.includes("banned")
          ? result.error.message
          : "Passkey sign-in was cancelled or not recognised.",
      );
      return;
    }
    finish();
  };

  return (
    <>
      <div className="text-muted-foreground flex items-center gap-3 text-xs" aria-hidden="true">
        <span className="bg-border h-px flex-1" />
        or
        <span className="bg-border h-px flex-1" />
      </div>
      <Button type="button" variant="outline" className="h-11 w-full" onClick={signIn} disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Fingerprint aria-hidden="true" />}
        Sign in with a passkey
      </Button>
    </>
  );
}
