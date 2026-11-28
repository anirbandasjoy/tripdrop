import "server-only";
import { getEnv } from "@/env";
import { logger } from "@/lib/logger";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/** True when an email provider is configured (otherwise reset links cannot be delivered). */
export function emailEnabled() {
  const env = getEnv();
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

/** Sends a transactional email through Resend's REST API. Never logs the message body. */
export async function sendEmail(message: EmailMessage) {
  const env = getEnv();
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    logger.warn("Email not sent: RESEND_API_KEY / EMAIL_FROM are not configured", { subject: message.subject });
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });
  if (!response.ok) {
    logger.error("Email provider rejected the message", { status: response.status, subject: message.subject });
    throw new Error("Email could not be sent");
  }
}
