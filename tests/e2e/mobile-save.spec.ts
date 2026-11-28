import path from "node:path";
import { statSync } from "node:fs";
import { devices, expect, test } from "@playwright/test";
import { emulateInstalledApp } from "./standalone";

const fixture = (name: string) => path.resolve("tests/e2e/fixtures", name);

test.use({ ...devices["iPhone 13"], defaultBrowserType: "chromium" });

test("on phones, downloads go straight to the gallery via the share sheet (no ZIP)", async ({ page }) => {
  await emulateInstalledApp(page);
  // Headless Chromium has no share sheet: record what would be shared instead.
  await page.addInitScript(() => {
    const shared: { name: string; size: number; type: string }[] = [];
    Object.assign(window, { __shared: shared });
    Object.assign(navigator, {
      canShare: (data: { files?: File[] }) => Boolean(data.files?.length),
      share: async (data: { files: File[] }) => {
        shared.push(...data.files.map((file) => ({ name: file.name, size: file.size, type: file.type })));
      },
    });
  });
  await page.goto("/gallery");
  await page.locator('input[type="file"][multiple][accept]').setInputFiles([fixture("trip-3.jpg")]);
  await expect(page.getByRole("region", { name: "Uploads" }).getByText("1 upload complete")).toBeVisible({
    timeout: 20_000,
  });
  await page.getByRole("button", { name: "Close uploads" }).click();

  await page.getByRole("button", { name: "Open trip-3.jpg" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Download original" }).click();
  const panel = page.getByRole("dialog", { name: "Save to your phone" });
  await expect(panel.getByText(/Save Image/)).toBeVisible({ timeout: 20_000 });
  await panel.getByRole("button", { name: "Save 1 photo to gallery" }).click();
  await expect(page.getByText("Saved — check your Photos or Gallery app")).toBeVisible();

  const shared = await page.evaluate(
    () => (window as unknown as { __shared: { name: string; size: number; type: string }[] }).__shared,
  );
  expect(shared).toEqual([{ name: "trip-3.jpg", size: statSync(fixture("trip-3.jpg")).size, type: "image/jpeg" }]);
});
