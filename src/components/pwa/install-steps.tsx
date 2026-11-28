import { EllipsisVertical, Plus, Share, SquarePlus } from "lucide-react";
import type { ReactNode } from "react";
import type { InstallPlatform } from "@/components/pwa/platform";

function Step({ number, children }: { number: number; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
        {number}
      </span>
      <span className="pt-0.5 text-[15px] leading-snug">{children}</span>
    </li>
  );
}

const Icon = ({ children }: { children: ReactNode }) => (
  <span className="bg-muted mx-0.5 inline-flex size-6 items-center justify-center rounded-md align-middle">
    {children}
  </span>
);

/** Manual install instructions for browsers without a one-tap install prompt. */
export function InstallSteps({ platform }: { platform: InstallPlatform }) {
  if (platform === "ios-safari" || platform === "ios-other") {
    return (
      <ol className="space-y-3.5">
        <Step number={1}>
          Tap{" "}
          <Icon>
            <Share className="size-3.5" aria-label="Share" />
          </Icon>{" "}
          <b>Share</b> in the browser toolbar
        </Step>
        <Step number={2}>
          Scroll and tap{" "}
          <Icon>
            <SquarePlus className="size-3.5" aria-hidden="true" />
          </Icon>{" "}
          <b>Add to Home Screen</b>
        </Step>
        <Step number={3}>
          Tap <b>Add</b>, then open <b>TripDrop</b> from your home screen
        </Step>
      </ol>
    );
  }
  return (
    <ol className="space-y-3.5">
      <Step number={1}>
        Tap the browser menu{" "}
        <Icon>
          <EllipsisVertical className="size-3.5" aria-label="menu" />
        </Icon>
      </Step>
      <Step number={2}>
        Choose{" "}
        <Icon>
          <Plus className="size-3.5" aria-hidden="true" />
        </Icon>{" "}
        <b>Install app</b> or <b>Add to Home screen</b>
      </Step>
      <Step number={3}>
        Open <b>TripDrop</b> from your home screen
      </Step>
    </ol>
  );
}
