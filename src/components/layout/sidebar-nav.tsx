"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ADMIN_ITEMS, NAV, SIDEBAR_ITEMS } from "@/components/layout/nav-items";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCurrentUser } from "@/features/auth/current-user";
import { cn } from "@/lib/utils";

/** Sidebar links; the super admin also sees People. Collapsed mode shows icons with tooltips. */
export function SidebarNav({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const { isSuperAdmin } = useCurrentUser();
  const items = isSuperAdmin
    ? [...SIDEBAR_ITEMS.filter((item) => item !== NAV.settings), ...ADMIN_ITEMS, NAV.settings]
    : SIDEBAR_ITEMS;
  return (
    <nav aria-label="Main" className="flex-1 space-y-1 px-3 py-2">
      {items.map((item) => {
        const active = item.match(pathname, search);
        const link = (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              active && "bg-sidebar-accent text-sidebar-accent-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <item.icon className="size-[18px] shrink-0" aria-hidden="true" />
            {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
          </Link>
        );
        if (!collapsed) return link;
        return (
          <Tooltip key={item.href}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        );
      })}
    </nav>
  );
}
