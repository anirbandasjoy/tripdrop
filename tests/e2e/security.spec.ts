import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL } from "./credentials";

test.describe("anonymous visitors", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("are redirected to the login page", async ({ page }) => {
    for (const path of ["/dashboard", "/gallery", "/albums", "/upload", "/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    }
  });

  test("invalid credentials are rejected", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(ADMIN_EMAIL);
    await page.getByLabel("Password", { exact: true }).fill("definitely-the-wrong-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert").filter({ hasText: /\w/ })).toContainText(
      /Incorrect email or password|Too many attempts/,
    );
    await expect(page).toHaveURL(/\/login$/);
  });

  test("public registration is disabled", async ({ request }) => {
    const response = await request.post("/api/auth/sign-up/email", {
      headers: { origin: "http://localhost:3000" },
      data: { email: "intruder@example.com", password: "a-long-password-123", name: "Intruder" },
    });
    expect(response.ok()).toBe(false);
  });

  test("gallery and media endpoints reject unauthorized requests", async ({ request }) => {
    const id = "3f1c2b8e-8a0d-4c3e-9d1a-5b6f7e8a9c0d";
    for (const url of [
      "/api/photos",
      `/api/photos/${id}`,
      `/api/photos/${id}/preview`,
      `/api/downloads/${id}`,
      "/api/albums",
      "/api/dashboard",
    ]) {
      expect((await request.get(url)).status(), url).toBe(401);
    }
    expect((await request.post("/api/cron/cleanup")).status()).toBe(401);
  });
});
