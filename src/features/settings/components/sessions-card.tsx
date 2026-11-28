"use client";

import { useQuery } from "@tanstack/react-query";
import { Laptop, Smartphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth/client";
import { formatDateTime } from "@/lib/utils/format";

const describeAgent = (agent?: string | null) => {
  if (!agent) return { label: "Unknown device", mobile: false };
  const mobile = /iphone|android|mobile|ipad/i.test(agent);
  const browser = /edg\//i.test(agent)
    ? "Edge"
    : /chrome/i.test(agent)
      ? "Chrome"
      : /firefox/i.test(agent)
        ? "Firefox"
        : /safari/i.test(agent)
          ? "Safari"
          : "Browser";
  const os = /iphone|ipad/i.test(agent)
    ? "iOS"
    : /android/i.test(agent)
      ? "Android"
      : /mac os/i.test(agent)
        ? "macOS"
        : /windows/i.test(agent)
          ? "Windows"
          : /linux/i.test(agent)
            ? "Linux"
            : "";
  return { label: `${browser}${os ? ` on ${os}` : ""}`, mobile };
};

/** Lists active sessions and allows revoking every other one. */
export function SessionsCard({ currentSessionId }: { currentSessionId: string }) {
  const [pending, setPending] = useState(false);
  const sessions = useQuery({
    queryKey: ["auth", "sessions"],
    queryFn: async () => (await authClient.listSessions()).data ?? [],
  });
  const revokeOthers = async () => {
    setPending(true);
    const { error } = await authClient.revokeOtherSessions();
    setPending(false);
    if (error) return toast.error("Could not sign out other devices.");
    toast.success("Other devices signed out");
    void sessions.refetch();
  };
  return (
    <div className="space-y-3">
      <ul className="divide-y rounded-lg border">
        {(sessions.data ?? []).map((session) => {
          const device = describeAgent(session.userAgent);
          const Icon = device.mobile ? Smartphone : Laptop;
          return (
            <li key={session.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
              <Icon className="text-muted-foreground size-4" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {device.label}
                  {session.id === currentSessionId && <span className="text-primary ml-2 text-xs">This device</span>}
                </p>
                <p className="text-muted-foreground text-xs">
                  Signed in {formatDateTime(new Date(session.createdAt).toISOString())}
                </p>
              </div>
            </li>
          );
        })}
        {sessions.isPending &&
          [0, 1].map((index) => (
            <li key={index} className="flex items-center gap-3 px-3 py-2.5">
              <Skeleton className="size-4 rounded" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
            </li>
          ))}
      </ul>
      <Button variant="outline" onClick={revokeOthers} disabled={pending || (sessions.data?.length ?? 0) < 2}>
        Sign out other devices
      </Button>
    </div>
  );
}
