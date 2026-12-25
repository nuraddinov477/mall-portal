// Browser check of the banner that goes from inside the mall into a shop and back; the home page and the sections have an arch instead (home.mjs) (components/SiteBanner.tsx). Reads only.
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
  if (!box) return null;
  const photo = (name) => {
    const img = box.querySelector(`img[src*="${name}"]`);
    if (!img) return null;
    const { scale, opacity } = getComputedStyle(img);
    return { scale: scale === "none" ? 1 : Number(scale), opacity: Number(opacity) };
  };
  return {
    inside: photo("inside"), store: photo("store"),
    veil: Number(getComputedStyle(box.querySelector("[data-veil]")).opacity), height: box.offsetHeight,
    title: [...document.querySelectorAll("h1")].find((h) => h.offsetParent)?.innerText ?? null,
    moving: box.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
  };
});
// The photo the visitor sees: the outer one until it has melted away.
const seen = (s) => ["inside", "store"].find((n) => s[n]?.opacity > 0.5);

{
  const context = await browser.newContext(phone);
  await context.route("**/api/track", (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  const photos = {};
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => { const name = r.url().match(/banner\/(inside|store)/)?.[1]; if (name) photos[name] = (photos[name] ?? 0) + 1; });
  await page.goto(`${BASE}/uz`);
  const home = await state(page);
  await page.goto(`${BASE}/uz/sections/oyoq-kiyim`);
  check("the home page and a section have no banner", home === null && (await state(page)) === null);
  await page.goto(`${BASE}/uz/shops`);
  await page.waitForTimeout(700);
  for (const name of Object.keys(photos)) delete photos[name];
  const steps = [await state(page)];
  // Every step: the new text is there while the photo is still moving; then the end state.
  const go = async (name, action, step, title, photo) => {
    await action();
    await page.waitForFunction((n) => document.querySelector("[data-banner]")?.dataset.banner === n, step);
    const during = await state(page);
    await page.waitForTimeout(700);
    const end = await state(page);
    steps.push(end);
    check(name, seen(end) === photo && during.title === title && during.moving > 0 && end.moving === 0, JSON.stringify({ photo: seen(end), during: during.title, moving: during.moving }));
  };
  await go("list -> shop: inside the shop", () => visible(page, 'main a[href$="/shops/qadam"]').click(), "2", "Qadam", "store");
  await go("Back: shop -> list", () => page.goBack(), "1", "Do'kon qidirish", "inside");
  check("a photo comes closer as it is left behind, and moves away on the way back",
    steps[1].inside.scale > 1.5 && steps[2].inside.scale < steps[1].inside.scale);
  check("the veil gets lighter on the way in", steps[0].veil > steps[1].veil);
  check("no photo loads again on the way", Object.keys(photos).length === 0, JSON.stringify(photos));
  check("inner banner is at most 100 px high", steps[0].height <= 100, `${steps[0].height} px`);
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
  await page.goto(`${BASE}/uz/shops`);
  await page.waitForTimeout(500);
  await visible(page, 'main a[href$="/shops/qadam"]').click();
  await page.waitForURL("**/shops/qadam");
  const after = await state(page);
  check("reduced motion: the photo does not move", after.inside.scale === 1 && seen(after) === "store" && after.moving === 0, JSON.stringify(after));
}
await browser.close();
process.exit(failed ? 1 : 0);
