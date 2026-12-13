import { detectGrok48 } from "./detect-grok-47";
import { sendAvailableEmail } from "./send-available";
import { listUnnotified, markNotified } from "./waitlist";

export type DispatchResult = {
  ok: true;
  available: boolean | null;
  sent: number;
};

export async function dispatchAvailabilityEmails(): Promise<DispatchResult> {
  const status = await detectGrok48();
  if (status.available !== true) {
    return { ok: true, available: status.available, sent: 0 };
  }

  const subscribers = await listUnnotified();
  let sent = 0;
  for (const subscriber of subscribers) {
    const delivered = await sendAvailableEmail(subscriber.email, subscriber.unsubToken);
    if (delivered) {
      await markNotified(subscriber.email);
      sent += 1;
    }
  }

  return { ok: true, available: true, sent };
}
