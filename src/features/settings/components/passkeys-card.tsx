"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Fingerprint, KeyRound, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { formatDate } from "@/lib/utils/format";

function deviceName() {
  const agent = navigator.userAgent;
  if (/iphone|ipad/i.test(agent)) return "iPhone / iPad";
  if (/android/i.test(agent)) return "Android phone";
  if (/mac os/i.test(agent)) return "Mac";
  if (/windows/i.test(agent)) return "Windows PC";
  return "This device";
}

/** Passwordless sign-in with Face ID, fingerprint, Windows Hello or a security key. */
export function PasskeysCard() {
  const queryClient = useQueryClient();
  const passkeys = useQuery({
    queryKey: ["auth", "passkeys"],
    queryFn: async () => (await authClient.passkey.listUserPasskeys()).data ?? [],
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["auth", "passkeys"] });
  const add = useMutation({
    mutationFn: async () => {
      const result = await authClient.passkey.addPasskey({ name: deviceName() });
      if (result?.error) throw new Error(result.error.message || "Passkey was not added.");
    },
    onSuccess: () => {
      toast.success("Passkey added. You can now sign in without a password.");
      void refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await authClient.passkey.deletePasskey({ id });
      if (error) throw new Error(error.message || "Could not remove passkey.");
    },
    onSuccess: () => {
      toast.success("Passkey removed");
      void refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-md space-y-3">
      {(passkeys.data ?? []).length > 0 && (
        <ul className="divide-y rounded-lg border">
          {passkeys.data?.map((key) => (
            <li key={key.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <KeyRound className="text-muted-foreground size-4" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{key.name || "Passkey"}</p>
                <p className="text-muted-foreground text-xs">
                  Added {formatDate(new Date(key.createdAt).toISOString())}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => remove.mutate(key.id)}
                aria-label={`Remove passkey ${key.name ?? ""}`}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Button onClick={() => add.mutate()} disabled={add.isPending}>
        <Fingerprint aria-hidden="true" />
        Add a passkey
      </Button>
      <p className="text-muted-foreground text-xs">
        Use Face ID, your fingerprint, a screen lock or a security key instead of typing your password.
      </p>
    </div>
  );
}
