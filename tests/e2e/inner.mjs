// Browser check of the inner pages in the new look: dark top with a light header, the shop's
// own photo in the arch, the map on the first screen of a phone, readable names, photos and
// gifts in the lists; the search page without JavaScript. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:inner
// BASE_URL may be the live site or a preview: counting is blocked. Optional: SHOTS, CHROME_PATH.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const PAGES = { shop: "/shops/qadam", map: "/map", "section-map": "/sections/oyoq-kiyim/map", search: "/shops", promotions: "/promotions", privacy: "/privacy" };

async function run(width, height, locale) {
  const label = `${width} px, ${locale}`;
  const context = await browser.newContext({ viewport: { width, height } });
  await context.route("**/api/track", (r) => r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const [name, path] of Object.entries(PAGES)) {
    await page.goto(`${BASE}/${locale}${path}`);
    await page.waitForTimeout(500);
    const seen = await page.evaluate(() => ({
      header: getComputedStyle(document.querySelector("header a")).color,
      titles: [...document.querySelectorAll("h1")].filter((h) => h.checkVisibility()).length,
      top: document.querySelector("[data-page-top]")?.getBoundingClientRect().top,
      side: document.documentElement.scrollWidth - innerWidth,
      banner: document.querySelectorAll("[data-banner]").length,
    }));
    check(`${label}, ${name}: dark top behind a light header, one title, no old banner`,
      seen.header === "rgb(250, 247, 242)" && seen.titles === 1 && seen.top <= 0 && seen.banner === 0 && seen.side <= 0, JSON.stringify(seen));
    if (path.includes("map") || name === "shop") {
      const names = await page.locator(".plan-name:visible").evaluateAll((all) => all.map((t) => {
        const place = t.closest("a").querySelector("rect").getBoundingClientRect(), text = t.getBoundingClientRect();
        return { size: parseFloat(getComputedStyle(t).fontSize) * t.getScreenCTM().a, fits: text.left > place.left && text.right < place.right && !t.textContent.includes("…") };
      }));
      check(`${label}, ${name}: shop names on the map are at least 12 px and fit`, names.length >= 6 && names.every((n) => n.size >= 12 && n.fits), `${Math.min(...names.map((n) => n.size)).toFixed(1)} px`);
    }
    if (name === "shop") {
      const photo = await page.locator(".room-arch img").evaluate((i) => ({ src: i.currentSrc.split("/").pop(), width: i.naturalWidth }));
      check(`${label}: the shop's own photo is in the arch`, photo.src === "qadam.webp" && photo.width > 0, JSON.stringify(photo));
    }
    if (name === "search" || name === "promotions") {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 60)); } scrollTo(0, 0); });
      // A promotion's own photo comes from the storage, which can take a few seconds.
      await page.waitForFunction(() => [...document.querySelectorAll(".card-arch img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
      const cards = await page.locator("main li a").evaluateAll((all) => all.map((a) => ({ photo: a.querySelector(".card-arch img")?.naturalWidth > 0, mark: a.querySelector("p")?.textContent || (a.querySelector("p svg") ? "gift" : "") })));
      check(`${label}, ${name}: every card has a photo in an arch${name === "promotions" ? " and a percent or a gift" : ""}`,
        cards.length > 0 && cards.every((c) => c.photo && (name === "search" || /^(−\d+%|\d\+\d|gift)$/.test(c.mark))), name === "promotions" ? cards.map((c) => c.mark).join(" ") : `${cards.length} cards`);
    }
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${width}-${locale}.png` });
  }
  if (width < 500) {
    // The mall's first wish: the map right after a tap on a shop.
    await page.goto(`${BASE}/${locale}/shops`);
    await page.locator('main li a[href*="/shops/"]').first().waitFor();
    const shops = await page.locator('main li a[href*="/shops/"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    const late = [];
    for (const href of shops) {
      await page.goto(BASE + href);
      await page.waitForTimeout(250);
      const bottom = await page.locator("main svg[role=group]:visible").first().evaluate((e) => Math.round(e.getBoundingClientRect().bottom));
      if (bottom > height) late.push(`${href} ${bottom}`);
    }
    check(`${label}: on all ${shops.length} shop pages the whole map is on the first screen`, shops.length === 12 && late.length === 0, late.join(", "));
  }
  check(`${label}: no errors in the browser`, errors.length === 0, errors[0]);
}
await Promise.all([run(360, 640, "uz"), run(360, 640, "ru"), run(1280, 800, "uz"), run(1280, 800, "ru")]).catch((e) => check("no crash", false, e.message.split("\n")[0]));

const plain = await browser.newPage({ javaScriptEnabled: false });
await plain.goto(`${BASE}/uz/shops`);
check("no JavaScript: the search page lists all 12 shops", (await plain.locator('main li a[href*="/shops/"]:visible').count()) === 12);
await browser.close();
process.exit(failed ? 1 : 0);
