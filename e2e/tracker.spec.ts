import { expect, test, type Page } from "@playwright/test";
import { isGrokModelId } from "../lib/detect-grok-47";
import { RELEASES } from "../lib/releases";
import {
  calendarToday,
  daysBetween,
  fmtLong,
  heroVersion,
  latestFlagship,
  parseISODate,
} from "../lib/tracker";

const latest = latestFlagship();
const byId = (id: string) => {
  const release = RELEASES.find((item) => item.id === id);
  if (!release) {
    throw new Error(`missing ${id}`);
  }
  return release;
};

const grok1 = byId("grok-1");
const grok2 = byId("grok-2");
const grok3 = byId("grok-3");
const grok4 = byId("grok-4");
const grok43 = byId("grok-4-3");
const grok45 = byId("grok-4-5");

test("Grok 4.8 ids stay distinct from Grok 4.7", () => {
  expect(isGrokModelId("grok-4.8", "4.8")).toBe(true);
  expect(isGrokModelId("grok-4-8", "4.8")).toBe(true);
  expect(isGrokModelId("grok-4.8-fast", "4.8")).toBe(true);
  expect(isGrokModelId("grok-4.7", "4.8")).toBe(false);
  expect(isGrokModelId("grok-4.80", "4.8")).toBe(false);
  expect(isGrokModelId("grok-4.7", "4.7")).toBe(true);
  expect(isGrokModelId("grok-4-7", "4.7")).toBe(true);
});

const today = calendarToday();
const HERO_VERSION = heroVersion(latest.name);
const HERO_DATE = fmtLong(latest.date);
const HERO_DAYS = String(daysBetween(parseISODate(latest.date), today));
const GAP_DEFAULT = String(
  Math.abs(daysBetween(parseISODate(grok4.date), parseISODate(latest.date))),
);
const GAP_1_TO_2 = String(
  Math.abs(daysBetween(parseISODate(grok1.date), parseISODate(grok2.date))),
);

function watchConsole(page: Page): { errors: string[]; failed: string[] } {
  const errors: string[] = [];
  const failed: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("Failed to load resource")) {
      errors.push(msg.text());
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().includes("/_vercel/insights/")) {
      failed.push(`${response.status()} ${response.url()}`);
    }
  });
  return { errors, failed };
}

async function overflowX(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

test.beforeAll(() => {
  expect(grok43.date).toBe("2026-04-30");
  expect(grok43.provisoire).toBe(true);
  expect(grok3.date).toBe("2025-02-19");
  expect(grok3.note).toMatch(/17/);
  expect(grok45.date).toBe("2026-07-08");
  expect(grok45.note).toMatch(/16 juil/);
});

async function openDetail(page: Page, id: string) {
  await page.locator(`[data-id="${id}"]`).click();
  await expect(page.locator("#drawer")).toHaveAttribute("aria-hidden", "false");
}

async function closeDetail(page: Page) {
  await page.keyboard.press("Escape");
  await expect(page.locator("#drawer")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#drawerBg")).toBeHidden();
}

test("visitor can read, filter, compare, and subscribe", async ({ page }) => {
  const { errors, failed } = watchConsole(page);
  await page.goto("/");

  await expect(page.locator("#heroVer")).toHaveText(HERO_VERSION);
  await expect(page.locator("#heroDate")).toContainText(HERO_DATE);
  await expect(page.locator("#heroAgo")).toHaveText(HERO_DAYS);
  await expect(page.locator("#heroType")).toHaveText("Mineure");
  await expect(page.locator("footer")).toContainText("Sources liées sur chaque ligne");
  await expect(page.locator("body")).not.toContainText("Maquette");
  await expect(page.locator("body")).not.toContainText("simulation");

  await page.getByRole("tab", { name: /Majeures/ }).click();
  await expect(page.locator('[data-id="grok-4"]')).toBeVisible();
  await expect(page.locator('[data-id="grok-4-7"]')).toBeHidden();
  await expect(page.locator('[data-id="grok-4-fast"]')).toBeHidden();
  await page.getByRole("tab", { name: /^Tout/ }).click();
  await expect(page.locator('[data-id="grok-4-7"]')).toBeVisible();

  const row = page.locator('[data-id="grok-4-7"]');
  await openDetail(page, "grok-4-7");
  await expect(page.locator("#dName")).toHaveText(latest.name);
  await expect(page.locator("#dSum")).toHaveText(latest.summary);
  await closeDetail(page);
  await expect(row).toBeFocused();

  await openDetail(page, "grok-4-3");
  await expect(page.locator("#dDate")).toHaveText(fmtLong(grok43.date));
  await expect(page.locator("#dTags")).toContainText("date provisoire");
  await expect(page.locator("#dNote")).toHaveText(grok43.note ?? "");
  await page.locator("#drawerBg").click({ position: { x: 8, y: 8 } });
  await expect(page.locator("#drawer")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#drawerBg")).toBeHidden();

  await openDetail(page, "grok-3");
  await expect(page.locator("#dNote")).toHaveText(grok3.note ?? "");
  await closeDetail(page);
  await openDetail(page, "grok-4-5");
  await expect(page.locator("#dNote")).toHaveText(grok45.note ?? "");
  await closeDetail(page);

  await expect(page.locator("#suite")).toContainText("Grok 4.8");
  await expect(page.locator("#suite")).toContainText("rumeur");
  await expect(page.locator("#alerte")).toContainText("Grok 4.8");
  await expect(page.locator("#alertMsg")).toContainText("catalogue");

  await expect(page.locator("#cmpA")).toHaveValue("grok-4");
  await expect(page.locator("#cmpB")).toHaveValue(latest.id);
  await expect(page.locator("#cmpGap")).toHaveText(GAP_DEFAULT);
  await page.locator("#cmpA").selectOption(grok1.id);
  await page.locator("#cmpB").selectOption(grok2.id);
  await expect(page.locator("#cmpGap")).toHaveText(GAP_1_TO_2);

  await page.getByRole("button", { name: "Thème d'affichage" }).click();
  await expect(page.getByRole("radio", { name: "Système" })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("radio", { name: "Sombre" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#themePop")).toBeHidden();
  await page.getByRole("button", { name: "Thème d'affichage" }).click();
  await page.locator("h1").click();
  await expect(page.locator("#themePop")).toBeHidden();

  await page.getByRole("button", { name: "Thème d'affichage" }).click();
  await page.getByRole("radio", { name: "Sombre" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme-pref", "dark");
  await expect(page.locator("#themeColor")).toHaveAttribute("content", "#0f0e0c");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme-pref", "dark");

  await page.route("**/api/notify", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, status: "pending" }),
    });
  });
  const posted = page.waitForRequest("**/api/notify");
  await page.locator("#alertEmail").fill("ada@example.com");
  await page.locator("label", { has: page.locator("#optVar") }).click();
  await page.locator("#alertForm button[type=submit]").click();
  const request = await posted;
  expect(request.postDataJSON()).toEqual({
    email: "ada@example.com",
    majors: true,
    variants: true,
  });
  await expect(page.locator("#alertMsg")).toHaveText(/t'a été envoyé/);
  expect(await overflowX(page)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
});

test("dark preference is set before first paint", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("grok-tracker-theme", "dark");
    const mark = window as Window & { __themeBroke?: boolean };
    const watch = () => {
      const html = document.documentElement;
      if (!html) {
        return;
      }
      let seen = html.getAttribute("data-theme");
      const check = () => {
        const next = html.getAttribute("data-theme");
        if (next === "light") {
          mark.__themeBroke = true;
        }
        if (seen === "dark" && next !== "dark") {
          mark.__themeBroke = true;
        }
        seen = next;
      };
      check();
      new MutationObserver(check).observe(html, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    };
    watch();
    new MutationObserver(watch).observe(document, { childList: true, subtree: true });
  });

  const response = await page.goto("/");
  const html = await response?.text();
  const head = html?.split("<body")[0] ?? "";
  expect(head).toContain("grok-tracker-theme");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.waitForTimeout(400);
  const broke = await page.evaluate(() =>
    Boolean((window as Window & { __themeBroke?: boolean }).__themeBroke),
  );
  expect(broke).toBe(false);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme-pref", "dark");
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("stacks the layout inside the screen", async ({ page }) => {
    const { errors, failed } = watchConsole(page);
    await page.goto("/");

    const nav = await page.locator("#nav").boundingBox();
    const brand = await page.locator(".brand").boundingBox();
    const alert = await page.locator("#navAlert").boundingBox();
    expect(nav!.height).toBeLessThan(80);
    expect(Math.abs(brand!.y - alert!.y)).toBeLessThan(16);

    await page.locator("#themeBtn").click();
    const pop = await page.locator("#themePop").boundingBox();
    expect(pop!.x).toBeGreaterThanOrEqual(-1);
    expect(pop!.x + pop!.width).toBeLessThanOrEqual(391);
    expect(pop!.y + pop!.height).toBeLessThanOrEqual(844);
    await page.keyboard.press("Escape");

    await page.waitForFunction(() => getComputedStyle(document.querySelector(".hero-ver")!).opacity === "1");
    const grok = await page.locator(".hero-grok").boundingBox();
    const ver = await page.locator(".hero-ver").boundingBox();
    expect(ver!.y).toBeGreaterThan(grok!.y + 8);
    expect(await page.locator(".hero-title").evaluate((el) => getComputedStyle(el).flexDirection)).toBe("column");

    const row = page.locator('[data-id="grok-4-7"]');
    await row.scrollIntoViewIfNeeded();
    const name = await row.locator(".tl-name").boundingBox();
    const date = await row.locator(".tl-date").boundingBox();
    const sum = await row.locator(".tl-sum").boundingBox();
    expect(Math.abs(name!.x - date!.x)).toBeLessThan(8);
    expect(date!.y).toBeLessThan(name!.y);
    expect(sum!.y).toBeGreaterThan(name!.y);

    await openDetail(page, "grok-4-7");
    await page.locator("#drawer").evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished)),
    );
    const drawer = await page.locator("#drawer").boundingBox();
    expect(drawer!.x).toBeLessThan(8);
    expect(drawer!.width).toBeGreaterThan(370);
    await page.keyboard.press("Escape");

    const cols = page.locator(".cmp-col");
    await cols.nth(1).scrollIntoViewIfNeeded();
    const colA = await cols.nth(0).boundingBox();
    const colB = await cols.nth(1).boundingBox();
    expect(colB!.y).toBeGreaterThan(colA!.y + 40);

    const card = page.locator(".next-card").first();
    await card.scrollIntoViewIfNeeded();
    const cardBox = await card.boundingBox();
    expect(cardBox!.width).toBeGreaterThan(280);
    expect(cardBox!.width).toBeLessThanOrEqual(390);

    const input = page.locator("#alertEmail");
    await input.scrollIntoViewIfNeeded();
    const inputBox = await input.boundingBox();
    expect(inputBox!.width).toBeGreaterThan(140);
    await expect(input).toBeVisible();

    expect(await overflowX(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
    expect(failed).toEqual([]);
  });
});
