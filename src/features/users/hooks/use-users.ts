"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { USER_ROLE } from "@/config/app";
import type { UserDto } from "@/features/users/types/user-dto";
import { authClient } from "@/lib/auth/client";
import { apiFetch } from "@/lib/http/api-client";

type Result = { error: { message?: string | null } | null };

/** Turns a Better Auth client result into a thrown error so React Query handles it. */
async function unwrap(promise: Promise<Result>) {
  const { error } = await promise;
  if (error) throw new Error(error.message || "Something went wrong. Please try again.");
}

export function useUsers() {
  return useQuery({ queryKey: ["users"], queryFn: ({ signal }) => apiFetch<UserDto[]>("/api/users", { signal }) });
}

export function useUserActions() {
  const queryClient = useQueryClient();
  const options = (success: string) => ({
    onSuccess: () => {
      toast.success(success);
      void queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });
  return {
    create: useMutation({
      mutationFn: (input: { name: string; email: string; password: string }) =>
        unwrap(authClient.admin.createUser({ ...input, role: USER_ROLE })),
      ...options("Member added"),
    }),
    setPassword: useMutation({
      mutationFn: (input: { userId: string; newPassword: string }) => unwrap(authClient.admin.setUserPassword(input)),
      ...options("Password updated"),
    }),
    ban: useMutation({
      mutationFn: (input: { userId: string; banReason?: string }) => unwrap(authClient.admin.banUser(input)),
      ...options("Member banned and signed out"),
    }),
    unban: useMutation({
      mutationFn: (userId: string) => unwrap(authClient.admin.unbanUser({ userId })),
      ...options("Member unbanned"),
    }),
    signOutEverywhere: useMutation({
      mutationFn: (userId: string) => unwrap(authClient.admin.revokeUserSessions({ userId })),
      ...options("Signed out on all devices"),
    }),
    remove: useMutation({
      mutationFn: (userId: string) => unwrap(authClient.admin.removeUser({ userId })),
      ...options("Member removed"),
    }),
  };
}
