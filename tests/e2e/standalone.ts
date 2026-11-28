import type { Page } from "@playwright/test";

/** Makes the page believe it runs as the installed app (display-mode: standalone). */
export async function emulateInstalledApp(page: Page) {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = (query: string) =>
      query.includes("display-mode: standalone")
        ? ({ ...original(query), matches: true, media: query } as MediaQueryList)
        : original(query);
  });
}
