"use client";

import { useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type PromptWindow = Window & { __tdInstallPrompt?: InstallPromptEvent };

/** Android/Chromium one-tap install. The event is captured early by the pre-paint script. */
export function useInstallPrompt() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const pick = () => setPrompt((window as PromptWindow).__tdInstallPrompt ?? null);
    const onInstalled = () => setInstalled(true);
    pick();
    window.addEventListener("td-install-ready", pick);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("td-install-ready", pick);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    (window as PromptWindow).__tdInstallPrompt = undefined;
    setPrompt(null);
  };
  return { canPrompt: prompt !== null, installed, install };
}
