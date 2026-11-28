"use client";

import { CheckCircle2, Copy, Download, Images, Maximize, Zap } from "lucide-react";
import { toast } from "sonner";
import { InstallSteps } from "@/components/pwa/install-steps";
import { detectInstallPlatform } from "@/components/pwa/platform";
import { useInstallPrompt } from "@/components/pwa/use-install-prompt";
import { BrandMark } from "@/components/shared/brand-mark";
import { useBrowserValue } from "@/components/shared/use-client-state";
import { Button } from "@/components/ui/button";

const BENEFITS = [
  { icon: Zap, text: "Opens instantly from your home screen" },
  { icon: Maximize, text: "Full-screen photos and videos" },
  { icon: Images, text: "Save photos straight to your gallery" },
];

/**
 * Phones and tablets use TripDrop as an installed app. In a mobile browser this screen replaces
 * the site (the pre-paint script hides it) and explains how to install on this exact device.
 */
export function InstallGate() {
  const gated = useBrowserValue(
    () => () => {},
    () => document.documentElement.dataset.installGate === "1",
    false,
  );
  const platform = useBrowserValue(
    () => () => {},
    () => detectInstallPlatform(navigator.userAgent, navigator.maxTouchPoints),
    "other",
  );
  const { canPrompt, installed, install } = useInstallPrompt();
  if (!gated) return null;
  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.origin);
    toast.success("Link copied. Paste it in Safari or Chrome.");
  };

  return (
    <div id="install-gate" className="bg-background pt-safe pb-safe fixed inset-0 z-[200] overflow-y-auto">
      <main className="mx-auto flex min-h-full max-w-md flex-col px-6 py-10">
        <BrandMark className="size-16" />
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Install TripDrop</h1>
        <p className="text-muted-foreground mt-2">
          TripDrop works as an app on phones and tablets. It takes a few seconds.
        </p>
        <ul className="mt-6 space-y-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit.text} className="flex items-center gap-3 text-[15px]">
              <span className="bg-accent text-accent-foreground flex size-9 items-center justify-center rounded-xl">
                <benefit.icon className="size-[18px]" aria-hidden="true" />
              </span>
              {benefit.text}
            </li>
          ))}
        </ul>
        <section aria-label="How to install" className="bg-card mt-8 rounded-2xl border p-5">
          {installed ? (
            <p className="flex items-start gap-3 text-[15px]" role="status">
              <CheckCircle2 className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
              Installed! Open <b>TripDrop</b> from your home screen to continue.
            </p>
          ) : canPrompt ? (
            <Button size="lg" className="h-12 w-full text-base" onClick={install}>
              <Download aria-hidden="true" /> Install app
            </Button>
          ) : platform === "in-app" ? (
            <div className="space-y-4 text-[15px]">
              <p>
                This in-app browser can&apos;t install apps. Open TripDrop in <b>Safari</b> (iPhone) or <b>Chrome</b>{" "}
                (Android).
              </p>
              <Button variant="outline" className="h-11 w-full" onClick={copyLink}>
                <Copy aria-hidden="true" /> Copy link
              </Button>
            </div>
          ) : (
            <InstallSteps platform={platform} />
          )}
        </section>
        <p className="text-muted-foreground mt-auto pt-8 text-center text-xs">
          On a computer, TripDrop works right in the browser.
        </p>
      </main>
    </div>
  );
}
