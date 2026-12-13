import { detectGrok47, detectGrok48 } from "./detect-grok-47";
import { sendAvailableEmail } from "./send-available";
import { listUnnotified, markNotified } from "./waitlist";

export type DispatchResult = {
  ok: true;
  available: boolean | null;
  sent: number;
};

type Version = "4.7" | "4.8";

async function availableVersion(): Promise<Version | null> {
  const [next, current] = await Promise.all([detectGrok48(), detectGrok47()]);
  if (next.error) {
    console.error("Grok 4.8 check failed", next.error);
  }
  if (current.error) {
    console.error("Grok 4.7 check failed", current.error);
  }
  if (next.available === true) {
    return "4.8";
  }
  if (current.available === true) {
    return "4.7";
  }
  return null;
}

function alreadyTold(notifiedModel: string | null, version: Version): boolean {
  const model = `grok-${version}`;
  if (notifiedModel === "grok-4.8" || notifiedModel === model) {
    return true;
  }
  return version === "4.7" && notifiedModel !== null;
}

export async function sendAvailableIfNeeded(
  email: string,
  unsubToken: string,
  notifiedModel: string | null,
): Promise<Version | null> {
  const version = await availableVersion();
  if (!version || alreadyTold(notifiedModel, version)) {
    return null;
  }
  const sent = await sendAvailableEmail(email, unsubToken, version);
  if (!sent) {
    return null;
  }
  await markNotified(email, `grok-${version}`);
  return version;
}

export async function dispatchAvailabilityEmails(): Promise<DispatchResult> {
  const version = await availableVersion();
  if (!version) {
    return { ok: true, available: false, sent: 0 };
  }

  const subscribers = await listUnnotified(`grok-${version}`);
  let sent = 0;
  for (const subscriber of subscribers) {
    const delivered = await sendAvailableEmail(
      subscriber.email,
      subscriber.unsubToken,
      version,
    );
    if (delivered) {
      await markNotified(subscriber.email, `grok-${version}`);
      sent += 1;
    }
  }

  return { ok: true, available: true, sent };
}
