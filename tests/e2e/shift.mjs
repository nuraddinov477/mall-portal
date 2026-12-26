// Browser check: a font that comes late must not move the page (CLS under 0.1). The fonts are
// held back for 2.5 s, as on a slow phone. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:shift
// BASE_URL may be the live site or a preview: counting is blocked. Optional: CHROME_PATH.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let failed = 0;
const paths = ["", "/sections/oyoq-kiyim", "/shops/qadam", "/shops/moda-line", "/map", "/sections/oyoq-kiyim/map", "/shops", "/promotions"];
async function run(locale, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.route("**/api/track", (r) => r.abort());
  await context.route("**/*.woff2", async (r) => { await new Promise((ok) => setTimeout(ok, 2500)); await r.continue(); });
  await context.addInitScript(() => {
    window.moved = [];
    new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.moved.push([e.value, e.sources?.[0]?.node?.className?.toString().slice(0, 40) ?? ""]); }).observe({ type: "layout-shift", buffered: true });
  });
  for (const path of paths) {
    const page = await context.newPage();
    await page.goto(`${BASE}/${locale}${path}`, { waitUntil: "load" });
    await page.waitForTimeout(3500);
    const moved = await page.evaluate(() => window.moved);
    const total = moved.reduce((sum, [value]) => sum + value, 0);
    if (total >= 0.1) failed++;
    console.log(`${total < 0.1 ? "PASS" : "FAIL"}  ${locale} ${width}px ${path || "home"}: moves by ${total.toFixed(3)}${total >= 0.1 ? ` ${JSON.stringify(moved.sort((a, b) => b[0] - a[0]).slice(0, 2))}` : ""}`);
    await page.close();
  }
}
await Promise.all([run("uz", 360, 640), run("ru", 360, 640), run("ru", 412, 823), run("ru", 1280, 800)]);
await browser.close();
process.exit(failed ? 1 : 0);
