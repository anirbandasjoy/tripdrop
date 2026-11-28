import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";

const fixture = (name: string) => path.resolve("tests/e2e/fixtures", name);
const memberEmail = `member-${Date.now()}@tripdrop.test`;
const memberPassword = "Member-Pass-12345";

async function signIn(browser: Browser, email: string, password: string): Promise<Page> {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  return page;
}

test("super admin manages members; members only delete their own photos", async ({ page: admin, browser }) => {
  await admin.goto("/users");
  await admin.getByRole("button", { name: "Add member" }).first().click();
  await admin.getByLabel("Name").fill("Rina Member");
  await admin.getByLabel("Email").fill(memberEmail);
  await admin.getByLabel("Temporary password").fill(memberPassword);
  await admin.getByRole("dialog").getByRole("button", { name: "Add member" }).click();
  await expect(admin.getByText(memberEmail)).toBeVisible();

  // Admin uploads a photo the member must not be able to delete.
  await admin.goto("/gallery");
  await admin.locator('input[type="file"][multiple][accept]').setInputFiles([fixture("trip-1.jpg")]);
  await expect(admin.getByRole("region", { name: "Uploads" }).getByText("1 upload complete")).toBeVisible({
    timeout: 20_000,
  });

  const member = await signIn(browser, memberEmail, memberPassword);
  await expect(member).toHaveURL(/\/dashboard$/);
  await expect(member.getByRole("link", { name: "People" })).toHaveCount(0);
  await member.goto("/users");
  await expect(member).toHaveURL(/\/dashboard$/);

  await member.goto("/gallery");
  await member.locator('input[type="file"][multiple][accept]').setInputFiles([fixture("trip-2.jpg")]);
  await expect(member.getByRole("region", { name: "Uploads" }).getByText("1 upload complete")).toBeVisible({
    timeout: 20_000,
  });

  await member.getByRole("button", { name: "Open trip-1.jpg" }).first().click();
  await expect(member.getByRole("dialog").getByRole("button", { name: "Download original" })).toBeVisible();
  await expect(member.getByRole("dialog").getByRole("button", { name: "Delete photo" })).toHaveCount(0);
  await member.keyboard.press("Escape");

  await member.getByRole("button", { name: "Open trip-2.jpg" }).first().click();
  await member.getByRole("dialog").getByRole("button", { name: "Delete photo" }).click();
  await member.getByRole("button", { name: "Delete permanently" }).click();
  await expect(member.getByText("1 photo deleted")).toBeVisible();

  // Super admin bans the member: their session ends immediately.
  await admin.goto("/users");
  await admin.getByRole("button", { name: "Actions for Rina Member" }).click();
  await admin.getByRole("menuitem", { name: "Ban" }).click();
  await admin.getByRole("button", { name: "Ban member" }).click();
  await expect(admin.getByText(/Banned/).first()).toBeVisible();
  await member.goto("/gallery");
  await expect(member).toHaveURL(/\/login/);

  await admin.getByRole("button", { name: "Actions for Rina Member" }).click();
  await admin.getByRole("menuitem", { name: "Remove member" }).click();
  await admin.getByRole("button", { name: "Remove member" }).click();
  await expect(admin.getByText(memberEmail)).toHaveCount(0);
});
