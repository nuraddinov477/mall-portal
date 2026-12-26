// Browser check of letters twice as large (the browser's own setting, 32 px instead of 16):
// no visitor page scrolls sideways and the header can be read. And of a broken page: our own
// words, "try again" works. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:largetext
// BASE_URL may be the live site or a preview: counting is blocked. Optional: SHOTS, CHROME_PATH.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const PAGES = ["", "/shops", "/shops?q=krasofka", "/promotions", "/map", "/sections/oyoq-kiyim", "/sections/oyoq-kiyim/map", "/shops/qadam", "/shops/telefon-markaz", "/privacy", "/yoq-sahifa"];
const ERROR = { uz: ["Sahifa ochilmadi", "Qayta urinish"], ru: ["Страница не открылась", "Попробовать снова"] };
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : `  (${extra})`}`); };

// A browser profile with the letters set to 32 px, as a person does it in Chrome's settings.
async function largeText(width) {
  const profile = mkdtempSync(join(tmpdir(), "large-text-"));
  mkdirSync(join(profile, "Default"));
  writeFileSync(join(profile, "Default", "Preferences"), JSON.stringify({ webkit: { webprefs: { default_font_size: 32 } } }));
  const context = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"], viewport: { width, height: 740 } });
  await context.route("**/api/track", (r) => r.abort());
  const page = await context.newPage();
  for (const locale of ["uz", "ru"]) for (const path of PAGES) {
    await page.goto(`${BASE}/${locale}${path}`, { waitUntil: "networkidle" });
    const seen = await page.evaluate(() => {
      const root = document.documentElement;
      const header = document.querySelector("header").getBoundingClientRect();
      const top = document.querySelector("header + * .stage, header ~ * .stage")?.getBoundingClientRect();
      const dark = getComputedStyle(document.querySelector("header")).backgroundColor === "rgb(5, 42, 32)";
      return { font: getComputedStyle(root).fontSize, side: root.scrollWidth - root.clientWidth, readable: dark || (top && top.top <= header.top) };
    });
    check(`letters 200%, ${width} px /${locale}${path}`, seen.font === "32px" && seen.side <= 0 && seen.readable, JSON.stringify(seen));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/large-${width}-${locale}${path.replaceAll("/", "-").replace("?", "_")}.png`, fullPage: true });
  }
  await context.close();
  rmSync(profile, { recursive: true, force: true });
}

async function brokenPage(browser, width, locale) {
  const context = await browser.newContext({ viewport: { width, height: 740 } });
  await context.route("**/api/track", (r) => r.abort());
  const page = await context.newPage();
  // Breaks the search page in this browser only, the moment one certain word is typed.
  await page.addInitScript(() => {
    const real = String.prototype.toLowerCase;
    window.broken = true;
    String.prototype.toLowerCase = function () {
      if (window.broken && String(this) === "BUZIL") throw new Error("test: a broken page");
      return real.call(this);
    };
  });
  await page.goto(`${BASE}/${locale}/shops`, { waitUntil: "networkidle" });
  await page.locator("#shop-search").fill("BUZIL");
  const [title, retry] = ERROR[locale];
  await page.getByRole("heading", { name: title }).waitFor({ timeout: 10000 }).catch(() => {});
  const name = `broken page, ${width} px ${locale}`;
  check(`${name}: our own words`, await page.getByRole("heading", { name: title }).isVisible());
  check(`${name}: the header and the footer stay`, (await page.locator("header a svg").first().isVisible()) && (await page.locator("footer").count()) === 1);
  check(`${name}: nothing technical is shown`, !(await page.locator("body").innerText()).includes("test: a broken page"));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/broken-${width}-${locale}.png` });
  await page.evaluate(() => { window.broken = false; });
  await page.getByRole("button", { name: retry }).click();
  await page.locator("#shop-search").waitFor({ timeout: 10000 }).catch(() => {});
  check(`${name}: "try again" brings the page back`, await page.locator("#shop-search").isVisible());
  await context.close();
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
await Promise.all([largeText(320), largeText(360), largeText(1280), (async () => {
  await brokenPage(browser, 360, "uz");
  await brokenPage(browser, 1280, "ru");
})()]);
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
