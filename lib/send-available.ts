import { unsubscribeUrl } from "./links";
import { sendTextEmail } from "./mail";
import { SITE_URL } from "./site";

export async function sendAvailableEmail(
  to: string,
  unsubToken: string,
  version: string,
): Promise<boolean> {
  const name = `Grok ${version}`;
  const text = [
    `${name} is on the xAI catalogue.`,
    "",
    SITE_URL,
    "",
    `Unsubscribe: ${unsubscribeUrl(unsubToken)}`,
  ].join("\n");
  return sendTextEmail(to, `${name} is available`, text);
}
