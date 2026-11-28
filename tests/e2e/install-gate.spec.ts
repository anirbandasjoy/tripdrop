import { devices, expect, test } from "@playwright/test";
import { emulateInstalledApp } from "./standalone";

const { defaultBrowserType: _iphoneBrowser, ...iphone } = devices["iPhone 13"];
const { defaultBrowserType: _androidBrowser, ...android } = devices["Pixel 7"];
void _iphoneBrowser;
void _androidBrowser;

test.describe("phones in the browser must install the app", () => {
  test.use(iphone);
  test("iPhone Safari shows Add to Home Screen steps and hides the site", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Install TripDrop" })).toBeVisible();
    await expect(page.getByText("Add to Home Screen")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeHidden();
  });

  test("the installed app goes straight in", async ({ page }) => {
    await emulateInstalledApp(page);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Install TripDrop" })).toHaveCount(0);
    await expect(page.getByText("Active photos")).toBeVisible();
  });
});

test.describe("Android browser", () => {
  test.use(android);
  test("shows install-app instructions", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Install TripDrop" })).toBeVisible();
    await expect(page.getByText(/Install app/).first()).toBeVisible();
  });
});

test("desktop keeps working as a normal website", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Install TripDrop" })).toHaveCount(0);
  await expect(page.getByText("Active photos")).toBeVisible();
});
