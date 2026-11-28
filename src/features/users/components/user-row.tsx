"use client";

import { Ban, KeyRound, LogOut, MoreHorizontal, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import { ActionMenu, type ActionItem } from "@/components/shared/action-menu";
import { Button } from "@/components/ui/button";
import type { UserDialog } from "@/features/users/components/user-dialogs";
import { useUserActions } from "@/features/users/hooks/use-users";
import type { UserDto } from "@/features/users/types/user-dto";
import { formatDate } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface UserRowProps {
  user: UserDto;
  isSelf: boolean;
  onDialog: (user: UserDto, dialog: UserDialog) => void;
}

export function UserRow({ user, isSelf, onDialog }: UserRowProps) {
  const actions = useUserActions();
  const admin = user.role === "SUPER_ADMIN";
  const items: ActionItem[] = [
    { label: "Reset password", icon: KeyRound, onSelect: () => onDialog(user, "password") },
    { label: "Sign out everywhere", icon: LogOut, onSelect: () => actions.signOutEverywhere.mutate(user.id) },
    user.banned
      ? { label: "Unban", icon: UserCheck, onSelect: () => actions.unban.mutate(user.id) }
      : { label: "Ban", icon: Ban, onSelect: () => onDialog(user, "ban"), destructive: true, separatorBefore: true },
    { label: "Remove member", icon: Trash2, onSelect: () => onDialog(user, "remove"), destructive: true },
  ];
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full font-semibold",
          user.banned ? "bg-muted text-muted-foreground" : "bg-accent text-accent-foreground",
        )}
      >
        {(user.name || user.email).charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm font-medium">
          <span className="truncate">{user.name}</span>
          {admin && <ShieldCheck className="text-primary size-4 shrink-0" aria-label="Super admin" />}
          {isSelf && <span className="text-muted-foreground text-xs font-normal">(you)</span>}
        </p>
        <p className="text-muted-foreground truncate text-xs">{user.email}</p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          {user.banned ? (
            <span className="text-destructive font-medium">Banned{user.banReason ? ` · ${user.banReason}` : ""}</span>
          ) : (
            `${user.activeUploads} photo${user.activeUploads === 1 ? "" : "s"}`
          )}
          {" · "}joined {formatDate(user.createdAt)}
        </p>
      </div>
      {!isSelf && !admin && (
        <ActionMenu
          title={user.name}
          items={items}
          trigger={
            <Button variant="ghost" size="icon" aria-label={`Actions for ${user.name}`}>
              <MoreHorizontal aria-hidden="true" />
            </Button>
          }
        />
      )}
    </li>
  );
}
