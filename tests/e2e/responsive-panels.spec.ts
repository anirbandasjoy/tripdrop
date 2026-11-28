import { expect, test } from "@playwright/test";

test("overlays are bottom drawers on phones and side sheets on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gallery");
  await page.getByRole("button", { name: "Sort and filter" }).click();
  const drawer = page.getByRole("dialog", { name: "Sort & filter" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("data-vaul-drawer-direction", "bottom");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  await page.getByRole("button", { name: /Create new/ }).click();
  const actions = page.getByRole("dialog", { name: "Create new" });
  await expect(actions.getByRole("button", { name: /Upload folder/ })).toBeVisible();
  await expect(actions.getByRole("button", { name: /Take photo/ })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Sort and filter" }).click();
  const sheet = page.getByRole("dialog", { name: "Sort & filter" });
  await expect(sheet).toBeVisible();
  await expect(sheet).not.toHaveAttribute("data-vaul-drawer-direction", /.*/);
  const box = await sheet.boundingBox();
  expect(box && box.x + box.width).toBeGreaterThan(1400);
});
