"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** True only after hydration on the client; avoids setState-in-effect "mounted" patterns. */
export function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Subscribes to a browser value (media query, fullscreen, localStorage) with an SSR fallback. */
export function useBrowserValue<T>(subscribe: (onChange: () => void) => () => void, read: () => T, serverValue: T) {
  return useSyncExternalStore(subscribe, read, () => serverValue);
}

const STORAGE_EVENT = "tripdrop:local-storage";

export function useLocalStorageFlag(key: string) {
  const value = useBrowserValue(
    (onChange) => {
      window.addEventListener(STORAGE_EVENT, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(STORAGE_EVENT, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    () => localStorage.getItem(key) === "1",
    false,
  );
  const setValue = (next: boolean) => {
    localStorage.setItem(key, next ? "1" : "0");
    window.dispatchEvent(new Event(STORAGE_EVENT));
  };
  return [value, setValue] as const;
}
