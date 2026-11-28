"use client";

import { LogOut, PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { BrandLockup, BrandMark } from "@/components/shared/brand-mark";
import { useLocalStorageFlag } from "@/components/shared/use-client-state";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/features/auth/use-sign-out";
import { NewMenu } from "@/features/uploads/components/new-menu";
import { cn } from "@/lib/utils";

const COLLAPSE_KEY = "tripdrop.sidebar-collapsed";

/** Desktop navigation (≥ lg). Collapsed state is a non-sensitive UI preference. */
export function AppSidebar() {
  const { signOut, pending } = useSignOut();
  const [collapsed, setCollapsed] = useLocalStorageFlag(COLLAPSE_KEY);
  const toggle = () => setCollapsed(!collapsed);

  return (
    <aside
      className={cn(
        "bg-sidebar sticky top-0 hidden h-dvh shrink-0 flex-col border-r transition-[width] duration-200 lg:flex",
        collapsed ? "w-[72px]" : "w-60",
      )}
    >
      <div className={cn("flex h-16 items-center px-4", collapsed && "justify-center px-0")}>
        {collapsed ? <BrandMark /> : <BrandLockup />}
      </div>
      <div className={cn("px-3 pt-1 pb-3", collapsed && "flex justify-center")}>
        <NewMenu
          side={collapsed ? "right" : "bottom"}
          trigger={
            <Button
              size="lg"
              className={cn("h-12 gap-2 rounded-2xl px-5 shadow-sm", !collapsed && "w-auto")}
              aria-label="Create new"
            >
              <Plus className="size-5" aria-hidden="true" />
              {!collapsed && "New"}
            </Button>
          }
        />
      </div>
      <SidebarNav collapsed={collapsed} />
      <div className={cn("space-y-1 border-t p-3", collapsed && "flex flex-col items-center")}>
        <Button
          variant="ghost"
          className={cn("w-full justify-start gap-3", collapsed && "w-auto justify-center")}
          onClick={signOut}
          disabled={pending}
        >
          <LogOut aria-hidden="true" />
          {collapsed ? <span className="sr-only">Log out</span> : "Log out"}
        </Button>
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "default"}
          className={cn(!collapsed && "w-full justify-start gap-3")}
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
          {!collapsed && "Collapse"}
        </Button>
      </div>
    </aside>
  );
}
