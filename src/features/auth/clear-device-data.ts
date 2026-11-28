"use client";

/**
 * Belt-and-braces wipe for browsers that ignore Clear-Site-Data (older Safari): drops Cache
 * Storage, service workers and web storage. Never throws — logout must always complete.
 */
export async function clearDeviceData() {
  await fetch("/api/session/clear", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
  try {
    if ("caches" in window) {
      for (const key of await caches.keys()) await caches.delete(key);
    }
    if ("serviceWorker" in navigator) {
      for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister();
    }
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    // Storage can be unavailable (private mode); the server session is already gone.
  }
}
