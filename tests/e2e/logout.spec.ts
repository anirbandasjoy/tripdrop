import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "./credentials";

test.use({ storageState: { cookies: [], origins: [] } });

test("logout clears the session and sensitive state; protected pages redirect", async ({ page, context }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/settings");
  await page.getByRole("main").getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect((await context.cookies()).some((cookie) => cookie.name.includes("session_token"))).toBe(false);
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((key) => !key.startsWith("tripdrop.sidebar") && key !== "theme"),
    ),
  ).toEqual([]);
  const leftovers = await page.evaluate(async () => ({
    caches: "caches" in window ? (await caches.keys()).length : 0,
    storage: localStorage.length + sessionStorage.length,
  }));
  expect(leftovers).toEqual({ caches: 0, storage: 0 });
  await page.goBack();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/gallery");
  await expect(page).toHaveURL(/\/login$/);
  const clear = await page.request.post("/api/session/clear", { headers: { origin: "http://localhost:3000" } });
  expect(clear.headers()["clear-site-data"]).toBe('"cache", "storage"');
});
