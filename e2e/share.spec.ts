import { expect, test } from "@playwright/test";
import { buildAvailableEmail } from "../lib/available-email";
import { WATCHED_VERSION } from "../lib/detect-grok-47";
import { unsubscribeUrl } from "../lib/links";
import { NOTIFY_FROM } from "../lib/site";

const ORIGIN = "https://www.isnewgrokmodelavailable.xyz";
const OG_IMAGE = `${ORIGIN}/og/default.png`;

function metaContent(html: string, attr: "property" | "name", key: string): string[] {
  const tags = html.match(/<meta\s[^>]*>/gi) ?? [];
  const found: string[] = [];
  for (const tag of tags) {
    if (!new RegExp(`\\b${attr}=["']${key}["']`).test(tag)) {
      continue;
    }
    const content = tag.match(/\bcontent=["']([^"']*)["']/);
    if (content?.[1]) {
      found.push(content[1]);
    }
  }
  return found;
}

test("share tags point at the public default image", async ({ request }) => {
  const page = await request.get("/");
  expect(page.status()).toBe(200);
  const html = await page.text();

  const og = [
    ...metaContent(html, "property", "og:image"),
    ...metaContent(html, "name", "og:image"),
  ];
  const twitter = [
    ...metaContent(html, "name", "twitter:image"),
    ...metaContent(html, "property", "twitter:image"),
  ];
  expect(og).toContain(OG_IMAGE);
  expect(twitter).toContain(OG_IMAGE);
  expect(metaContent(html, "name", "twitter:card")).toContain("summary_large_image");
  expect(html).not.toContain("vercel.app");
  expect(html).not.toContain("opengraph-image");

  const image = await request.get(new URL(OG_IMAGE).pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/png");
});

test("availability email uses the watched version and the real unsubscribe link", () => {
  const token = "preview-token";
  const unsub = unsubscribeUrl(token);
  const from = NOTIFY_FROM.match(/<([^<>]+)>/)?.[1];
  expect(from).toBeTruthy();

  const message = buildAvailableEmail(WATCHED_VERSION, token);
  expect(message.subject).toBe(`Nouveau modèle Grok : Grok ${WATCHED_VERSION}`);
  expect(message.html).toContain(`Grok ${WATCHED_VERSION}`);
  expect(message.html).toContain(`href="${unsub}"`);
  expect(message.html).toContain(from!);
  expect(message.html).not.toContain("{{");
  expect(message.html).not.toContain("exemple.invalid");
  expect(message.html).not.toContain("vercel.app");
  expect(message.html).not.toContain("21 septembre 2026");
  expect(message.text).toContain(`Grok ${WATCHED_VERSION}`);
  expect(message.text).toContain(unsub);
  expect(message.text).not.toContain("exemple.invalid");

  const released = buildAvailableEmail("4.7", token);
  expect(released.html).toContain("Grok 4.7");
  expect(released.html).toContain("21 septembre 2026");
  expect(released.html).toContain("https://x.ai/news/grok-4-7");
  expect(released.html).toContain(`href="${unsub}"`);
  expect(released.html).not.toContain("{{");
  expect(released.html).not.toContain("exemple.invalid");

  const hostile = buildAvailableEmail(`4.8"><img alt=`, token);
  expect(hostile.html).not.toContain("<img");
  expect(hostile.html).toContain("&lt;img");
  expect(hostile.html).toContain("&quot;&gt;");
});
