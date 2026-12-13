import { buildAvailableEmail } from "./available-email";
import { sendTextEmail } from "./mail";

export async function sendAvailableEmail(
  to: string,
  unsubToken: string,
  version: string,
): Promise<boolean> {
  const message = buildAvailableEmail(version, unsubToken);
  return sendTextEmail(to, message.subject, message.text, message.html);
}
