"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { ResponsivePanel } from "@/components/shared/responsive-panel";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pending?: boolean;
  destructive?: boolean;
  onConfirm: () => void;
  children?: ReactNode;
}

/** Confirmation for destructive actions (drawer on mobile, sheet on desktop); locked while pending. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  return (
    <ResponsivePanel
      open={props.open}
      onOpenChange={props.onOpenChange}
      title={props.title}
      description={props.description}
      locked={props.pending}
      footer={
        <>
          <Button
            variant={props.destructive ? "destructive" : "default"}
            onClick={props.onConfirm}
            disabled={props.pending}
          >
            {props.pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {props.confirmLabel}
          </Button>
          <Button variant="outline" onClick={() => props.onOpenChange(false)} disabled={props.pending}>
            Cancel
          </Button>
        </>
      }
    >
      {props.children}
    </ResponsivePanel>
  );
}
