import { SITE_URL } from "./site";

export function confirmUrl(token: string): string {
  return `${SITE_URL}/api/confirm?token=${encodeURIComponent(token)}`;
}

export function unsubscribeUrl(token: string): string {
  return `${SITE_URL}/api/unsubscribe?token=${encodeURIComponent(token)}`;
}
