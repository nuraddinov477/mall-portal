// Browser check of sitemap.xml, robots.txt and the privacy page. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:privacy
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let failed = 0;
const check = (name, ok, info = "") => {
  if (!ok) failed++;
  console.log(ok ? "PASS " : "FAIL ", name, info);
};

const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
check("sitemap: no admin or API page anywhere in the file", urls.length > 0 && !/\/(admin|api)\b/.test(xml), `${urls.length} addresses`);
const titles = await Promise.all(urls.map(async (u) => {
  const r = await fetch(BASE + u);
  return [u, r.status, (await r.text()).match(/<title>([^<]*)/)?.[1] ?? ""];
}));
// next start answers a missing page with 200, so the title is checked too (docs/lessons.md).
const missing = (await (await fetch(`${BASE}/uz/shops/no-such-shop`)).text()).match(/<title>([^<]*)/)?.[1];
const bad = titles.filter(([u, status, title]) => status !== 200 || (title === missing && !/^\/(uz|ru)$/.test(u)));
check("sitemap: every address opens", bad.length === 0, bad.map(String).join("; "));
const robots = await (await fetch(`${BASE}/robots.txt`)).text();
check("robots.txt closes the panel and names the sitemap", /Disallow: \/uz\/admin/.test(robots) && /Disallow: \/ru\/admin/.test(robots) && /Sitemap: http\S+\/sitemap\.xml/.test(robots));

const TITLE = { uz: "Maxfiylik", ru: "Конфиденциальность" };
await Promise.all(["uz", "ru"].flatMap((locale) => [360, 1280].map(async (width) => {
  const context = await browser.newContext({ viewport: { width, height: 800 }, locale: "uz" });
  await context.route("**/api/track", (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${BASE}/${locale}`, { waitUntil: "networkidle" });
  await page.locator("footer a[href$='/privacy']").click();
  await page.waitForURL(`**/${locale}/privacy`);
  await page.locator("h1:visible", { hasText: TITLE[locale] }).waitFor();
  const s = await page.evaluate(() => {
    const main = [...document.querySelectorAll("main")].find((m) => m.offsetParent);
    return { items: main.querySelectorAll("dl").length, raw: /Privacy\.|undefined/.test(main.innerText), over: document.documentElement.scrollWidth - innerWidth };
  });
  check(`${locale} ${width}px: footer link opens the page, all items, no sideways scroll`, s.items === 10 && !s.raw && s.over <= 0 && errors.length === 0, JSON.stringify({ ...s, errors }));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/privacy-${locale}-${width}.png`, fullPage: true });
  if (width === 360) {
    // What the text says about the browser: a language cookie until it closes, a mark in the tab.
    await page.locator("header a[hreflang], header a[href$='/privacy']").first().click();
    await page.waitForURL(`**/${locale === "uz" ? "ru" : "uz"}/privacy`);
    const cookies = await context.cookies();
    const marks = await page.evaluate(() => [Object.keys(sessionStorage).filter((k) => !k.startsWith("__")), Object.keys(localStorage)]);
    check(`${locale}: the browser keeps only what the text says`,
      cookies.every((c) => c.name === "NEXT_LOCALE" && c.expires === -1) && marks[0].every((k) => k === "visit") && marks[1].length === 0,
      JSON.stringify([cookies.map((c) => [c.name, c.expires]), marks]));
  }
})));
await browser.close();
process.exit(failed ? 1 : 0);
