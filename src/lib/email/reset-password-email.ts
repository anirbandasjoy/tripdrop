import { APP_NAME } from "@/config/app";
import type { EmailMessage } from "@/lib/email/send-email";

const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

/** Plain, accessible reset email (no tracking pixels, no external images). */
export function resetPasswordEmail(input: { to: string; name: string; url: string; minutes: number }): EmailMessage {
  const name = escape(input.name || "there");
  const url = escape(input.url);
  return {
    to: input.to,
    subject: `Reset your ${APP_NAME} password`,
    text: `Hi ${input.name || "there"},\n\nUse this link to choose a new ${APP_NAME} password (valid for ${input.minutes} minutes):\n${input.url}\n\nIf you didn't ask for this, you can ignore this email. Your password won't change.`,
    html: `<!doctype html><html><body style="margin:0;background:#f5f5f7;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#1e1b2e">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:440px;background:#fff;border-radius:16px;padding:32px">
<tr><td><p style="margin:0 0 4px;font-weight:700;font-size:18px">${APP_NAME}</p>
<h1 style="margin:16px 0 8px;font-size:20px">Reset your password</h1>
<p style="margin:0 0 24px;line-height:1.5;color:#55536a">Hi ${name}, tap the button to choose a new password. The link works for ${input.minutes} minutes and can be used once.</p>
<a href="${url}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:12px">Choose a new password</a>
<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#77758a">If you didn't ask for this, ignore this email. Your password won't change.</p>
</td></tr></table></td></tr></table></body></html>`,
  };
}
