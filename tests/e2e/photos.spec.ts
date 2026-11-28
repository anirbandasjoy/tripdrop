import path from "node:path";
import { expect, test } from "@playwright/test";

const fixture = (name: string) => path.resolve("tests/e2e/fixtures", name);

test("batch upload handles partial failures, then gallery, viewer, selection and deletion work", async ({ page }) => {
  const albumName = `E2E Trip ${Date.now()}`;
  await page.goto("/albums?new=1");
  await page.getByLabel("Name").fill(albumName);
  await page.getByRole("button", { name: "Create album" }).click();
  await expect(page.getByRole("heading", { name: albumName })).toBeVisible();

  // Upload straight into this album via the native picker; progress appears in the upload tray.
  await page
    .locator('input[type="file"][multiple][accept]')
    .setInputFiles([fixture("trip-1.jpg"), fixture("trip-2.jpg"), fixture("trip-3.jpg"), fixture("not-an-image.jpg")]);
  const tray = page.getByRole("region", { name: "Uploads" });
  await expect(tray.getByText("1 upload failed")).toBeVisible({ timeout: 30_000 });
  await expect(tray.getByText(/3 of 4 uploaded/)).toBeVisible();
  await expect(tray.getByText(/not a supported (image|photo)/)).toBeVisible();
  await expect(tray.getByRole("button", { name: "Retry not-an-image.jpg" })).toHaveCount(0);
  await tray.getByRole("button", { name: "Close uploads" }).click();
  await expect(tray).toHaveCount(0);

  await page.goto("/albums");
  await page.getByRole("link", { name: new RegExp(albumName) }).click();
  await expect(page.getByText("3 photos").first()).toBeVisible();

  await page.getByRole("button", { name: "Open trip-2.jpg" }).click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.getByText("trip-2.jpg").first()).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page).not.toHaveURL(/photo=$/);
  const download = page.waitForEvent("download");
  await viewer.getByRole("button", { name: "Download original" }).click();
  expect((await download).suggestedFilename()).toMatch(/^trip-\d\.jpg$/);
  await expect(viewer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();

  await page.getByRole("button", { name: "Select trip-1.jpg" }).click();
  await expect(page.getByText("1 selected")).toBeVisible();
  await page.getByRole("button", { name: /Select all 3/ }).click();
  await expect(page.getByText("3 selected")).toBeVisible();
  const zip = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download selected as ZIP" }).click();
  expect((await zip).suggestedFilename()).toMatch(/^tripdrop-photos-\d{4}-\d{2}-\d{2}\.zip$/);
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByText("selected")).toHaveCount(0);

  await page.getByRole("button", { name: "Select trip-3.jpg" }).click();
  await page.getByRole("button", { name: "Delete selected" }).click();
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page.getByText("1 photo deleted")).toBeVisible();
  await expect(page.getByRole("button", { name: "Open trip-3.jpg" })).toHaveCount(0);

  await page.getByRole("button", { name: "More album actions" }).click();
  await page.getByRole("menuitem", { name: "Delete album" }).click();
  await page.getByText(/Also delete 2 photos/).click();
  await page.getByRole("button", { name: "Delete album and photos" }).click();
  await expect(page).toHaveURL(/\/albums$/);
});
