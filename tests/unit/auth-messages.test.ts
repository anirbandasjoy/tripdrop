import { describe, expect, it } from "vitest";
import { initialSignInNotice, signInErrorMessage } from "@/features/auth/auth-messages";
import { resetPasswordEmail } from "@/lib/email/reset-password-email";

describe("password reset email", () => {
  it("escapes user-controlled values and includes the link and expiry", () => {
    const mail = resetPasswordEmail({
      to: "a@b.co",
      name: '<script>"x"</script>',
      url: "https://app.test/api/auth/reset-password/T?callbackURL=/reset-password",
      minutes: 30,
    });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
    expect(mail.text).toContain("https://app.test/api/auth/reset-password/T");
    expect(mail.text).toContain("30 minutes");
  });
});

describe("sign-in messages", () => {
  it("never reveals whether an account exists", () => {
    expect(signInErrorMessage({ status: 401 })).toBe("Incorrect email or password.");
    expect(signInErrorMessage({ status: 429 })).toMatch(/Too many attempts/);
    expect(initialSignInNotice({ sessionExpired: true })).toMatch(/expired/);
    expect(initialSignInNotice({ sessionExpired: false })).toBeNull();
  });
});
