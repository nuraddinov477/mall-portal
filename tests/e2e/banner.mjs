// Browser check of the banner that walks from outside the mall into a shop and back (components/SiteBanner.tsx). Reads only.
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
  const photo = (name) => {
    const img = box.querySelector(`img[src*="${name}"]`);
    if (!img) return null;
    const { scale, opacity } = getComputedStyle(img);
    return { scale: scale === "none" ? 1 : Number(scale), opacity: Number(opacity), same: window.photos?.[name] === img };
  };
  return {
    outside: photo("outside"), inside: photo("inside"), store: photo("store"),
    veil: Number(getComputedStyle(box.querySelector("[data-veil]")).opacity), height: box.offsetHeight,
    // Where the doors of the outside photo are: 86 % down, the point it comes closer to.
    doors: (() => { const i = box.querySelector('img[src*="outside"]'); if (!i) return null; const r = i.getBoundingClientRect(); return Math.round(r.top + r.height * 0.86 - box.getBoundingClientRect().top); })(),
    title: [...document.querySelectorAll("h1")].find((h) => h.offsetParent)?.innerText ?? null,
    // The section cards of the home page have movements of their own, checked below.
    moving: document.getAnimations().filter((a) => a.playState === "running" && !a.effect.target.closest(".animate-rise")).map((a) => `${a.effect.target.closest("[data-banner]") ? "banner" : "OTHER"} ${a.effect.getTiming().duration}`),
  };
});
// The photo the visitor sees: the outermost one that has not melted away.
const seen = (s) => ["outside", "inside", "store"].find((n) => s[n].opacity > 0.5);

{
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  const errors = [];
  const photos = {};
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => { const name = r.url().match(/banner\/(outside|inside|store)/)?.[1]; if (name) photos[name] = (photos[name] ?? 0) + 1; });
  await page.goto(`${BASE}/uz`);
  await page.waitForTimeout(700);
  await page.evaluate(() => { window.photos = Object.fromEntries(["outside", "inside", "store"].map((n) => [n, document.querySelector(`[data-banner] img[src*="${n}"]`)])); });
  const steps = [await state(page)];
  // Every step: the new text is there while the photo is still moving; then the end state.
  const go = async (name, action, url, title, photo) => {
    await action();
    await page.waitForURL(url);
    await page.waitForFunction((n) => document.querySelector("[data-banner]").dataset.banner === n, url.includes("/shops/") ? "2" : url.endsWith("/uz") ? "0" : "1");
    const during = await state(page);
    await page.waitForTimeout(700);
    const end = await state(page);
    const kept = ["outside", "inside", "store"].every((n) => end[n].same);
    steps.push(end);
    check(name, kept && seen(end) === photo && during.title === title && during.moving.length > 0
      && during.moving.every((m) => m === "banner 500") && end.moving.length === 0,
    JSON.stringify({ photo: seen(end), veil: end.veil, during: during.title, moving: during.moving.length }));
    return end;
  };
  const section = await go("home -> section: inside the mall", () => visible(page, 'a[href$="/sections/oyoq-kiyim"]').click(), "**/sections/oyoq-kiyim", "Oyoq kiyim", "inside");
  await go("section -> shop: inside the shop", () => visible(page, 'main a[href$="/shops/qadam"]').click(), "**/shops/qadam", "Qadam", "store");
  await go("Back: shop -> section", () => page.goBack(), "**/sections/oyoq-kiyim", "Oyoq kiyim", "inside");
  await go("Back: section -> home", () => page.goBack(), "**/uz", null, "outside");
  check("a photo comes closer as it is left behind, and moves away on the way back",
    steps[0].outside.scale === 1 && steps[1].outside.scale > 1.5 && steps[1].inside.scale < steps[2].inside.scale && steps[4].outside.scale === 1);
  check("going in, the doors stay inside the banner", steps[1].doors > 20 && steps[1].doors < steps[1].height - 20, `${steps[1].doors} of ${steps[1].height} px`);
  check("the veil gets lighter on the way in", steps[0].veil > steps[1].veil && steps[1].veil > steps[2].veil);
  check("every photo was requested once", ["outside", "inside", "store"].every((n) => photos[n] === 1), JSON.stringify(photos));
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
  const cards = (p) => p.evaluate(() => document.getAnimations().filter((x) => x.animationName === "rise").map((x) => x.effect.getComputedTiming().endTime));
  const calm = await context.newPage();
  await calm.goto(`${BASE}/uz`, { waitUntil: "commit" });
  await calm.locator(".animate-rise").first().waitFor();
  check("reduced motion: the section cards do not move", (await cards(calm)).length === 0);
  const lively = await (await browser.newContext(phone)).newPage();
  await lively.addInitScript(() => addEventListener("animationstart", (e) => { if (e.animationName === "rise") (window.rise ??= []).push(e.target.getAnimations()[0].effect.getComputedTiming().endTime); }));
  await lively.goto(`${BASE}/uz`);
  await lively.waitForTimeout(1200);
  const ends = await lively.evaluate(() => window.rise ?? []);
  check("the 6 section cards come up one after another within 1 s", new Set(ends).size === 6 && Math.max(...ends) <= 1000 && (await cards(lively)).length === 0, ends.join());
  check("reduced motion: the photo does not move", [before, after].every((s) => s.outside.scale === 1 && s.inside.scale === 1) && seen(after) === "inside" && after.moving.length === 0 && after.title === "Ayollar", JSON.stringify(after));
}
await browser.close();
process.exit(failed ? 1 : 0);
