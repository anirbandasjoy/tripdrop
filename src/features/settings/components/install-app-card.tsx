"use client";

import { Download, Share } from "lucide-react";
import { useEffect, useState } from "react";
import { useBrowserValue } from "@/components/shared/use-client-state";
import { Button } from "@/components/ui/button";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Native install prompt where supported, plus manual instructions for iOS Safari. */
export function InstallAppCard() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const installed = useBrowserValue(
    (onChange) => {
      const query = window.matchMedia("(display-mode: standalone)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(display-mode: standalone)").matches,
    false,
  );
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (installed) return <p className="text-muted-foreground text-sm">TripDrop is installed on this device.</p>;
  return (
    <div className="space-y-3 text-sm">
      {promptEvent && (
        <Button
          onClick={async () => {
            await promptEvent.prompt();
            setPromptEvent(null);
          }}
        >
          <Download aria-hidden="true" />
          Install TripDrop
        </Button>
      )}
      <ul className="text-muted-foreground space-y-1.5">
        <li>
          <span className="text-foreground font-medium">iPhone / iPad:</span> open in Safari, tap{" "}
          <Share className="inline size-3.5" aria-label="Share" /> Share, then “Add to Home Screen”.
        </li>
        <li>
          <span className="text-foreground font-medium">Android:</span> open the browser menu and choose “Install app”.
        </li>
        <li>
          <span className="text-foreground font-medium">Desktop:</span> use the install icon in the address bar.
        </li>
      </ul>
      <p className="text-muted-foreground text-xs">
        Uploading, downloading and browsing photos need an internet connection; photos are never stored offline.
      </p>
    </div>
  );
}
