"use client";

import type { FormEvent, ReactNode } from "react";
import { useIsMobile } from "@/components/shared/use-is-mobile";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface ResponsivePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** When set, body + footer are wrapped in a <form> so Enter submits and buttons can be type="submit". */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** Prevent closing (e.g. while a destructive action is running). */
  locked?: boolean;
  className?: string;
}

/**
 * The app's only modal surface: a swipeable bottom Drawer on phones, a right-hand Sheet on
 * tablets/desktops. Keeps every overlay thumb-reachable on mobile and non-blocking on desktop.
 */
export function ResponsivePanel(props: ResponsivePanelProps) {
  const isMobile = useIsMobile();
  const onOpenChange = (open: boolean) => {
    if (!props.locked || open) props.onOpenChange(open);
  };
  const body = <div className={cn("min-h-0 flex-1 overflow-y-auto px-4", props.className)}>{props.children}</div>;
  const wrap = (footer: ReactNode) =>
    props.onSubmit ? (
      <form onSubmit={props.onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        {body}
        {footer}
      </form>
    ) : (
      <>
        {body}
        {footer}
      </>
    );

  if (isMobile) {
    return (
      <Drawer open={props.open} onOpenChange={onOpenChange} dismissible={!props.locked} repositionInputs={false}>
        <DrawerContent className="pb-safe max-h-[92dvh]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-base">{props.title}</DrawerTitle>
            {props.description && <DrawerDescription>{props.description}</DrawerDescription>}
          </DrawerHeader>
          {wrap(props.footer && <DrawerFooter className="[&_button]:h-11">{props.footer}</DrawerFooter>)}
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Sheet open={props.open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md" showCloseButton={!props.locked}>
        <SheetHeader className="border-b">
          <SheetTitle className="text-base">{props.title}</SheetTitle>
          {props.description && <SheetDescription>{props.description}</SheetDescription>}
        </SheetHeader>
        {wrap(
          props.footer && (
            <SheetFooter className="border-t sm:flex-row-reverse sm:justify-start">{props.footer}</SheetFooter>
          ),
        )}
      </SheetContent>
    </Sheet>
  );
}
