// Browser check of the zoom between pages (components/PageZoom.tsx). Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:zoom
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let failed = 0;
const check = (name, ok, info = "") => {
  if (!ok) failed++;
  console.log(ok ? "PASS " : "FAIL ", name, info);
};

// Opens the site on a phone-size screen and records every animation of a page.
async function open(options = {}, init = () => {}) {
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, ...options });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.zooms = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (frames, timing) {
      if (this.tagName === "MAIN") {
        const animation = original.call(this, frames, timing);
        window.zooms.push({ from: frames[0].transform, ms: timing.duration, seen: this.innerText.slice(0, 20), wide: document.documentElement.scrollWidth });
        return animation;
      }
      return original.call(this, frames, timing);
    };
  });
  await page.addInitScript(init);
  await page.goto(`${BASE}/uz`);
  await page.waitForTimeout(700);
  const go = async (action, url) => {
    await page.evaluate(() => { window.zooms = []; });
    await action();
    await page.waitForURL(url);
    await page.waitForTimeout(500);
    return page.evaluate(() => window.zooms);
  };
  return { page, errors, go };
}
const visible = (page, selector) => page.locator(`${selector}:visible`).first();
const isIn = (z) => z.length === 1 && z[0].from === "scale(0.95)" && z[0].ms <= 300 && z[0].wide === 360;
const isOut = (z) => z.length === 1 && z[0].from === "scale(1.05)" && z[0].ms <= 300 && z[0].wide === 360;

{
  const { page, errors, go } = await open();
  check("no effect on the first page", (await page.evaluate(() => window.zooms.length)) === 0);
  await page.evaluate(() => window.scrollTo(0, 150));
  let z = await go(() => visible(page, 'a[href$="/sections/oyoq-kiyim"]').click(), "**/sections/oyoq-kiyim");
  check("home -> section zooms in", isIn(z), JSON.stringify(z));
  z = await go(() => visible(page, 'main a[href$="/shops/qadam"]').click(), "**/shops/qadam");
  check("section -> shop zooms in", isIn(z), JSON.stringify(z));
  z = await go(() => page.goBack(), "**/sections/oyoq-kiyim");
  check("Back: shop -> section zooms out", isOut(z), JSON.stringify(z));
  z = await go(() => page.goBack(), "**/uz");
  check("Back: section -> home zooms out", isOut(z), JSON.stringify(z));
  const y = await page.evaluate(() => window.scrollY);
  check("Back returns to the same place on the page", Math.abs(y - 150) < 5, `scroll ${y}`);
  z = await go(() => page.goForward(), "**/sections/oyoq-kiyim");
  check("Forward button zooms in", isIn(z), JSON.stringify(z));

  await go(() => visible(page, 'main a[href$="/shops/qadam"]').click(), "**/shops/qadam");
  const map = () => page.evaluate(() => [...document.querySelectorAll(".react-transform-component")].find((e) => e.offsetParent)?.style.transform);
  const before = await map();
  await visible(page, 'button[aria-label="Kattalashtirish"]').click();
  await page.waitForTimeout(500);
  check("the map still zooms after the effect", (await map()) !== before, `${before} -> ${await map()}`);
  await visible(page, 'button[aria-label="Asl o\'lcham"]').click();
  await page.waitForTimeout(500);
  z = await go(() => visible(page, 'svg a[href$="/shops/gentleman"]').click(), "**/shops/gentleman");
  check("shop -> shop on the map opens without the effect", z.length === 0, JSON.stringify(z));
  // Pressing Back twice quickly must not leave a half-faded page.
  await page.goBack(); await page.goBack(); await page.waitForTimeout(600);
  const style = await page.evaluate(() => { const m = [...document.querySelectorAll("main")].find((e) => e.offsetParent); const s = getComputedStyle(m); return [s.opacity, s.transform, m.getAnimations().length].join(); });
  check("nothing is left after two quick Backs", style === "1,none,0", style);
  check("no page errors", errors.length === 0, errors.join());
}
{
  const { page, go, errors } = await open({ reducedMotion: "reduce" });
  const z = await go(() => visible(page, 'a[href$="/sections/ayollar"]').click(), "**/sections/ayollar");
  check("reduced motion: opens without the effect", z.length === 0 && errors.length === 0);
}
{
  const { page, go, errors } = await open({}, () => { delete Element.prototype.animate; });
  await go(() => visible(page, 'a[href$="/sections/ayollar"]').click(), "**/sections/ayollar");
  check("old browser: the page opens normally", (await visible(page, "h1").innerText()) === "Ayollar" && errors.length === 0, errors.join());
}
await browser.close();
process.exit(failed ? 1 : 0);
