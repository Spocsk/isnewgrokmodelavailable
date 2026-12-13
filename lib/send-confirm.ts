import { confirmUrl, unsubscribeUrl } from "./links";
import { sendTextEmail } from "./mail";

function scope(majors: boolean, variants: boolean): string {
  const parts: string[] = [];
  if (majors) {
    parts.push("versions majeures et mineures");
  }
  if (variants) {
    parts.push("variantes");
  }
  return parts.join(" et ");
}

export async function sendConfirmEmail(
  to: string,
  confirmToken: string,
  unsubToken: string,
  majors: boolean,
  variants: boolean,
): Promise<boolean> {
  const text = [
    "Confirme ton inscription aux alertes Grok.",
    "",
    `Tu as demandé : ${scope(majors, variants)}.`,
    "L'inscription ne compte qu'après ce clic :",
    confirmUrl(confirmToken),
    "",
    `Se désinscrire : ${unsubscribeUrl(unsubToken)}`,
  ].join("\n");
  return sendTextEmail(to, "Confirme ton alerte Grok", text);
}
