import { expect, test as setup } from "@playwright/test";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "./credentials";

setup("administrator can log in", async ({ page }) => {
  expect(ADMIN_EMAIL, "Set SUPER_ADMIN_EMAIL / E2E_ADMIN_EMAIL").not.toBe("");
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText("Active photos")).toBeVisible();
  await page.context().storageState({ path: "tests/e2e/.auth/admin.json" });
});
