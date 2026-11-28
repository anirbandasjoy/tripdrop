"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BOTTOM_ITEMS, NAV } from "@/components/layout/nav-items";
import { NewMenu } from "@/features/uploads/components/new-menu";
import { selectActiveCount, useUploadStore } from "@/features/uploads/store/upload-store";
import { cn } from "@/lib/utils";

/** Mobile tab bar (< lg). The centre "+" opens the New drawer: photos, folder, camera, album. */
export function BottomNav() {
  const pathname = usePathname();
  const search = useSearchParams();
  const activeUploads = useUploadStore(selectActiveCount);

  return (
    <nav
      aria-label="Main"
      className="bg-background/95 pb-safe fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {BOTTOM_ITEMS.map((item) => {
          if (item.href === NAV.upload.href) {
            return (
              <li key={item.href} className="flex items-center justify-center">
                <NewMenu
                  side="top"
                  trigger={
                    <button
                      type="button"
                      aria-label="Create new: upload photos, folder or album"
                      className="bg-primary text-primary-foreground relative flex size-14 items-center justify-center rounded-2xl shadow-md active:scale-95"
                    >
                      <Plus className="size-7" aria-hidden="true" />
                      {activeUploads > 0 && (
                        <span className="bg-foreground text-background absolute -top-1 -right-1 min-w-5 rounded-full px-1 text-center text-[10px] leading-5">
                          {activeUploads}
                          <span className="sr-only"> uploads in progress</span>
                        </span>
                      )}
                    </button>
                  }
                />
              </li>
            );
          }
          const active = item.match(pathname, search);
          return (
            <li key={item.href} className="flex">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-muted-foreground flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active && "text-primary",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-14 items-center justify-center rounded-full transition-colors",
                    active && "bg-accent",
                  )}
                >
                  <item.icon className="size-[22px]" aria-hidden="true" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
