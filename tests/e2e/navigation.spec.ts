import { expect, test } from "@playwright/test";

const noHorizontalOverflow = () => document.documentElement.scrollWidth <= window.innerWidth;

test("desktop shows the sidebar, mobile shows bottom navigation, with no horizontal overflow", async ({ page }) => {
  for (const width of [1920, 1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/dashboard");
    await expect(page.getByRole("complementary").getByRole("link", { name: "Expiring soon" })).toBeVisible();
    expect(await page.evaluate(noHorizontalOverflow), `width ${width}`).toBe(true);
  }
  for (const width of [768, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/dashboard", "/gallery", "/upload", "/albums", "/settings"]) {
      await page.goto(path);
      await expect(page.locator("nav.fixed").getByRole("link", { name: "Gallery" })).toBeVisible();
      expect(await page.evaluate(noHorizontalOverflow), `${path} at ${width}`).toBe(true);
    }
  }
  await page.locator("nav.fixed").getByRole("link", { name: "Albums" }).click();
  await expect(page).toHaveURL(/\/albums$/);
});

test("PWA manifest is valid and the service worker never caches private routes", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "TripDrop", display: "standalone" });
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(
    expect.arrayContaining(["192x192", "512x512"]),
  );
  const sw = await (await request.get("/sw.js")).text();
  expect(sw).toContain('url.pathname.startsWith("/_next/static/")');
  expect(sw).not.toMatch(/cache\.put\([^)]*api/);
  expect((await request.get("/offline.html")).ok()).toBe(true);
});
