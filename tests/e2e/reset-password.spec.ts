import { expect, test } from "@playwright/test";
import { MongoClient } from "mongodb";

const ORIGIN = { origin: "http://localhost:3000" };
const email = `reset-${Date.now()}@tripdrop.test`;

/** Stands in for the inbox: reads the newest reset token Better Auth stored for this run. */
async function latestResetToken() {
  const client = new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/?replicaSet=rs0");
  try {
    const doc = await client
      .db(process.env.MONGODB_DB_NAME ?? "tripdrop")
      .collection<{ identifier: string }>("verification")
      .findOne({ identifier: /^reset-password:/ }, { sort: { _id: -1 } });
    return doc?.identifier.replace("reset-password:", "") ?? null;
  } finally {
    await client.close();
  }
}

test("forgot password → email link → new password → sign in; links are single-use", async ({
  page,
  request,
  browser,
}) => {
  const created = await request.post("/api/auth/admin/create-user", {
    headers: ORIGIN,
    data: { email, password: "Original-Pass-123", name: "Reset Tester", role: "USER" },
  });
  expect(created.ok()).toBe(true);

  const anon = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const visitor = await anon.newPage();
  await visitor.goto("/login");
  await visitor.getByRole("link", { name: "Forgot password?" }).click();
  await expect(visitor).toHaveURL(/\/forgot-password$/);
  expect(
    (
      await visitor.request.post("/api/auth/request-password-reset", {
        headers: ORIGIN,
        data: { email, redirectTo: "/reset-password" },
      })
    ).ok(),
  ).toBe(true);
  const token = await latestResetToken();
  expect(token).toBeTruthy();

  await visitor.goto(`/reset-password?token=${token}`);
  await visitor.getByLabel("New password", { exact: true }).fill("short");
  await visitor.getByRole("button", { name: "Save new password" }).click();
  await expect(visitor.getByText("Use at least 12 characters", { exact: true })).toBeVisible();
  await visitor.getByLabel("New password", { exact: true }).fill("Brand-New-Pass-456");
  await visitor.getByLabel("Confirm new password").fill("Brand-New-Pass-456");
  await visitor.getByRole("button", { name: "Save new password" }).click();
  await expect(visitor.getByText("Password updated. Sign in with your new password.")).toBeVisible();

  await visitor.getByLabel("Email").fill(email);
  await visitor.getByLabel("Password", { exact: true }).fill("Brand-New-Pass-456");
  await visitor.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(visitor).toHaveURL(/\/dashboard$/);

  await visitor.goto(`/reset-password?token=${token}`);
  await visitor.getByLabel("New password", { exact: true }).fill("Another-Pass-789");
  await visitor.getByLabel("Confirm new password").fill("Another-Pass-789");
  await visitor.getByRole("button", { name: "Save new password" }).click();
  await expect(visitor.getByText(/expired or was already used/)).toBeVisible();
  await visitor.goto("/reset-password?error=INVALID_TOKEN");
  await expect(visitor.getByRole("heading", { name: "Link expired" })).toBeVisible();
  await anon.close();

  const users = await (await request.get("/api/users")).json();
  const member = users.find((user: { email: string }) => user.email === email);
  await request.post("/api/auth/admin/remove-user", { headers: ORIGIN, data: { userId: member.id } });
  void page;
});
