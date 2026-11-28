import path from "node:path";
import { devices, expect, test } from "@playwright/test";
import { emulateInstalledApp } from "./standalone";

const { defaultBrowserType: _browser, ...pixel } = devices["Pixel 7"];
void _browser;
test.use(pixel);

const fixture = (name: string) => path.resolve("tests/e2e/fixtures", name);

test("Android saves originals with a real download (lands in Gallery), never a ZIP", async ({ page }) => {
  await emulateInstalledApp(page);
  await page.goto("/gallery");
  await page
    .locator('input[type="file"][multiple][accept]')
    .setInputFiles([fixture("trip-1.jpg"), fixture("trip-2.jpg")]);
  await expect(page.getByRole("region", { name: "Uploads" }).getByText("2 uploads complete")).toBeVisible({
    timeout: 20_000,
  });
  await page.getByRole("button", { name: "Close uploads" }).click();

  // Single photo from the viewer: one tap, straight to the download manager.
  await page.getByRole("button", { name: "Open trip-1.jpg" }).first().click();
  const single = page.waitForEvent("download");
  await page.getByRole("dialog").getByRole("button", { name: "Download original" }).click();
  expect((await single).suggestedFilename()).toBe("trip-1.jpg");
  await expect(page.getByText("Saving to your phone")).toBeVisible();
  await page.keyboard.press("Escape");

  // Several photos: one download per original, no ZIP.
  await page.getByRole("button", { name: "Select trip-1.jpg" }).first().click();
  await page.getByRole("button", { name: "Select trip-2.jpg" }).first().click();
  await page.getByRole("button", { name: "Download selected" }).click();
  const panel = page.getByRole("dialog", { name: "Save to your phone" });
  await expect(panel.getByText(/Download.*folder/)).toBeVisible();
  const names: string[] = [];
  page.on("download", (download) => names.push(download.suggestedFilename()));
  await panel.getByRole("button", { name: "Save 2 photos to Gallery" }).click();
  await expect(page.getByText("2 photos saved to your phone")).toBeVisible({ timeout: 15_000 });
  expect(names.sort()).toEqual(["trip-1.jpg", "trip-2.jpg"]);
  expect(names.some((name) => name.endsWith(".zip"))).toBe(false);
});
