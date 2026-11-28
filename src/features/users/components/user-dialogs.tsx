"use client";

import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generatePassword, PasswordField } from "@/features/users/components/password-field";
import { useUserActions } from "@/features/users/hooks/use-users";
import type { UserDto } from "@/features/users/types/user-dto";

export type UserDialog = "password" | "ban" | "remove" | null;

interface UserDialogsProps {
  user: UserDto | null;
  dialog: UserDialog;
  onClose: () => void;
}

/** Reset password, ban (with reason) and remove flows for one member. */
export function UserDialogs({ user, dialog, onClose }: UserDialogsProps) {
  const actions = useUserActions();
  const [password, setPassword] = useState(generatePassword);
  const [reason, setReason] = useState("");
  if (!user) return null;
  const close = (open: boolean) => !open && onClose();
  const resetPassword = (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 12) return;
    actions.setPassword.mutate({ userId: user.id, newPassword: password }, { onSuccess: onClose });
  };

  return (
    <>
      <ResponsivePanel
        open={dialog === "password"}
        onOpenChange={close}
        title={`Reset password for ${user.name}`}
        description="Share the new password privately. Their existing sessions stay signed in until you sign them out."
        onSubmit={resetPassword}
        locked={actions.setPassword.isPending}
        className="py-4"
        footer={
          <>
            <Button type="submit" disabled={actions.setPassword.isPending || password.length < 12}>
              {actions.setPassword.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Set password
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </>
        }
      >
        <PasswordField id="reset-password" label="New password" value={password} onChange={setPassword} />
      </ResponsivePanel>
      <ConfirmDialog
        open={dialog === "ban"}
        onOpenChange={close}
        title={`Ban ${user.name}?`}
        description="They are signed out everywhere and cannot sign in until you unban them. Their photos stay available."
        confirmLabel="Ban member"
        destructive
        pending={actions.ban.isPending}
        onConfirm={() =>
          actions.ban.mutate({ userId: user.id, banReason: reason.trim() || undefined }, { onSuccess: onClose })
        }
      >
        <div className="space-y-1.5 py-2">
          <Label htmlFor="ban-reason">
            Reason <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="ban-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="h-11 text-base md:text-sm"
          />
        </div>
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === "remove"}
        onOpenChange={close}
        title={`Remove ${user.name}?`}
        description={`Their account is deleted permanently. Their ${user.activeUploads} photo(s) stay until they expire and will show as "Removed user".`}
        confirmLabel="Remove member"
        destructive
        pending={actions.remove.isPending}
        onConfirm={() => actions.remove.mutate(user.id, { onSuccess: onClose })}
      />
    </>
  );
}
