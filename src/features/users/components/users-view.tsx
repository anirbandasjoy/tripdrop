"use client";

import { UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/features/auth/current-user";
import { AddUserPanel } from "@/features/users/components/add-user-panel";
import { UserDialogs, type UserDialog } from "@/features/users/components/user-dialogs";
import { UserRow } from "@/features/users/components/user-row";
import { useUsers } from "@/features/users/hooks/use-users";
import type { UserDto } from "@/features/users/types/user-dto";
import { errorMessage } from "@/lib/http/api-client";

export function UsersView() {
  const me = useCurrentUser();
  const users = useUsers();
  const [adding, setAdding] = useState(false);
  const [target, setTarget] = useState<{ user: UserDto | null; dialog: UserDialog }>({ user: null, dialog: null });
  const active = users.data?.filter((user) => !user.banned).length ?? 0;

  return (
    <>
      <PageHeader
        title="People"
        description={
          users.data
            ? `${active} active member${active === 1 ? "" : "s"} · only you can add or remove people`
            : "Manage who can access this trip."
        }
        actions={
          <Button onClick={() => setAdding(true)}>
            <UserPlus aria-hidden="true" />
            Add member
          </Button>
        }
      />
      {users.isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : users.isError ? (
        <EmptyState
          icon={Users}
          title="People could not be loaded"
          description={errorMessage(users.error)}
          action={<Button onClick={() => users.refetch()}>Try again</Button>}
        />
      ) : (
        <ul className="bg-card max-w-3xl divide-y rounded-2xl border">
          {users.data.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isSelf={user.id === me.userId}
              onDialog={(selected, dialog) => setTarget({ user: selected, dialog })}
            />
          ))}
        </ul>
      )}
      <AddUserPanel open={adding} onOpenChange={setAdding} />
      <UserDialogs
        user={target.user}
        dialog={target.dialog}
        onClose={() => setTarget((current) => ({ ...current, dialog: null }))}
      />
    </>
  );
}
