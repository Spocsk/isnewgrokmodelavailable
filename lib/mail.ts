import { Resend } from "resend";
import { NOTIFY_FROM } from "./site";

export async function sendTextEmail(
  to: string,
  subject: string,
  text: string,
  html?: string,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return false;
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: NOTIFY_FROM,
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });

  if (error) {
    console.error("Resend send failed", error.message);
    return false;
  }
  return true;
}
