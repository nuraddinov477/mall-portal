// Browser check of the banner photo that stays between pages (components/SiteBanner.tsx). Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:banner
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let failed = 0;
const check = (name, ok, info = "") => {
  if (!ok) failed++;
  console.log(ok ? "PASS " : "FAIL ", name, info);
};
const phone = { viewport: { width: 360, height: 640 } };
const visible = (page, selector) => page.locator(`${selector}:visible`).first();
const state = (page) => page.evaluate(() => {
  const box = document.querySelector("[data-banner]");
  const img = box.querySelector("img");
  return {
    same: window.photo === img, scale: Number(getComputedStyle(img).scale === "none" ? 1 : getComputedStyle(img).scale),
    veil: Number(getComputedStyle(box.children[1]).opacity), height: box.offsetHeight,
    title: [...document.querySelectorAll("h1")].find((h) => h.offsetParent)?.innerText ?? null,
    moving: document.getAnimations().filter((a) => a.playState === "running").map((a) => `${a.effect.target.closest("[data-banner]") ? "banner" : "OTHER"} ${a.effect.getTiming().duration}`),
  };
});

{
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  const errors = [];
  let photos = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => { if (/banner\/(phone|wide)/.test(r.url())) photos++; });
  await page.goto(`${BASE}/uz`);
  await page.waitForTimeout(700);
  await page.evaluate(() => { window.photo = document.querySelector("[data-banner] img"); });
  const steps = [await state(page)];
  // Every step: the new text is there while the photo is still moving; then the end state.
  const go = async (name, action, url, title) => {
    await action();
    await page.waitForURL(url);
    await page.waitForFunction((n) => document.querySelector("[data-banner]").dataset.banner === n, url.includes("/shops/") ? "2" : url.endsWith("/uz") ? "0" : "1");
    const during = await state(page);
    await page.waitForTimeout(700);
    const end = await state(page);
    const from = steps.at(-1);
    const nearer = end.scale > from.scale, clearer = end.veil < from.veil;
    steps.push(end);
    check(name, end.same && nearer === clearer && end.scale !== from.scale && during.title === title && during.moving.length > 0
      && during.moving.every((m) => m === "banner 500") && end.moving.length === 0,
    JSON.stringify({ scale: [from.scale, end.scale], veil: [from.veil, end.veil], during: during.title, moving: during.moving }));
    return end;
  };
  const section = await go("home -> section: closer and clearer", () => visible(page, 'a[href$="/sections/oyoq-kiyim"]').click(), "**/sections/oyoq-kiyim", "Oyoq kiyim");
  await go("section -> shop: closest", () => visible(page, 'main a[href$="/shops/qadam"]').click(), "**/shops/qadam", "Qadam");
  await go("Back: shop -> section", () => page.goBack(), "**/sections/oyoq-kiyim", "Oyoq kiyim");
  await go("Back: section -> home", () => page.goBack(), "**/uz", null);
  check("scale grows from page to page and comes back", steps[0].scale < steps[1].scale && steps[1].scale < steps[2].scale && steps[3].scale === steps[1].scale && steps[4].scale === steps[0].scale);
  check("the photo was requested once", photos === 1, String(photos));
  check("inner banner is at most 100 px high", section.height <= 100, `${section.height} px`);
  check("no page errors", errors.length === 0, errors.join());
  const late = [];
  for (const locale of ["uz", "ru"]) {
    await page.goto(`${BASE}/${locale}/promotions`);
    await page.goto(`${BASE}/${locale}/map`);
    const slugs = new Set();
    for (const tab of await page.locator('main button[role=tab], main [role=group] button, main button[aria-pressed]').all()) {
      if (await tab.isVisible()) await tab.click();
      for (const href of await page.locator("main svg a:visible").evaluateAll((a) => a.map((x) => x.getAttribute("href")))) slugs.add(href);
    }
    if (slugs.size !== 12) late.push(`${locale}: only ${slugs.size} shops found`);
    for (const href of slugs) {
      await page.goto(BASE + href);
      const bottom = await visible(page, "main section svg[role=group]").evaluate((e) => Math.round(e.getBoundingClientRect().bottom));
      if (bottom > 640) late.push(`${href} ${bottom}`);
    }
  }
  check("all 12 shops, both languages: the whole map is on a 360x640 screen", late.length === 0, late.join(", "));
}
{
  const context = await browser.newContext({ ...phone, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${BASE}/uz`);
  await page.waitForTimeout(500);
  const before = await state(page);
  await visible(page, 'a[href$="/sections/ayollar"]').click();
  await page.waitForURL("**/sections/ayollar");
  const after = await state(page);
  check("reduced motion: the photo does not move", before.scale === 1 && after.scale === 1 && after.moving.length === 0 && after.title === "Ayollar", JSON.stringify(after));
}
await browser.close();
process.exit(failed ? 1 : 0);
