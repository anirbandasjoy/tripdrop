"use client";

import type { LucideIcon } from "lucide-react";
import { useState, type ReactElement } from "react";
import { useIsMobile } from "@/components/shared/use-is-mobile";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface ActionItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  destructive?: boolean;
  description?: string;
  separatorBefore?: boolean;
}

interface ActionMenuProps {
  title: string;
  trigger: ReactElement;
  items: ActionItem[];
  align?: "start" | "end";
  side?: "top" | "bottom" | "right";
}

/** Action list: a bottom action drawer with large touch targets on phones, a dropdown on desktop. */
export function ActionMenu({ title, trigger, items, align = "end", side = "bottom" }: ActionMenuProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const run = (item: ActionItem) => {
    setOpen(false);
    // Let the drawer start closing before opening any follow-up panel.
    window.setTimeout(item.onSelect, isMobile ? 150 : 0);
  };

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent className="pb-safe">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-base">{title}</DrawerTitle>
          </DrawerHeader>
          <ul className="px-2 pb-3">
            {items.map((item) => (
              <li key={item.label} className={cn(item.separatorBefore && "mt-1 border-t pt-1")}>
                <button
                  type="button"
                  onClick={() => run(item)}
                  className={cn(
                    "active:bg-muted flex min-h-14 w-full items-center gap-4 rounded-xl px-3 text-left",
                    item.destructive && "text-destructive",
                  )}
                >
                  <item.icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium">{item.label}</span>
                    {item.description && (
                      <span className="text-muted-foreground block text-xs">{item.description}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} side={side} className="min-w-52">
        {items.map((item) => (
          <div key={item.label}>
            {item.separatorBefore && <DropdownMenuSeparator />}
            <DropdownMenuItem variant={item.destructive ? "destructive" : "default"} onSelect={() => run(item)}>
              <item.icon aria-hidden="true" />
              {item.label}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
