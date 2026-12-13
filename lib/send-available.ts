import { unsubscribeUrl } from "./links";
import { sendTextEmail } from "./mail";
import { SITE_URL } from "./site";

export async function sendAvailableEmail(
  to: string,
  unsubToken: string,
): Promise<boolean> {
  const text = [
    "Grok 4.7 is on the xAI catalogue.",
    "",
    SITE_URL,
    "",
    `Unsubscribe: ${unsubscribeUrl(unsubToken)}`,
  ].join("\n");
  return sendTextEmail(to, "Grok 4.7 is available", text);
}
