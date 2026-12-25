// Browser check of the home page: the gate opens, lamps, doors, promotions, the way on the map,
// the evening footer; without JavaScript and with motion switched off too. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:home
// BASE_URL may be the live site or a preview: counting is blocked. Optional: SHOTS, CHROME_PATH.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
async function open(options, path) {
  const context = await browser.newContext(options);
  await context.route("**/api/track", (r) => r.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.goto(BASE + path);
  return page;
}
const lit = (page, what) => page.locator(`[data-${what}]:visible`).first().getAttribute("data-lit");
const bring = async (page, what) => { await page.locator(`[data-${what}]:visible`).first().evaluate((e) => e.scrollIntoView({ block: "center" })); await page.waitForTimeout(1500); };
const floors = { uz: "2-qavat", ru: "2 этаж" };

async function walk(width, height, locale) {
  const label = `${width} px, ${locale}`;
  const page = await open({ viewport: { width, height } }, `/${locale}`);
  const times = await page.evaluate(() => {
    const ends = (sel) => [...document.querySelectorAll(sel)].flatMap((e) => e.getAnimations().map((a) => { const t = a.effect.getComputedTiming(); return { start: t.delay, end: t.endTime }; }));
    return { arches: ends(".gate-arch"), lamps: ends(".gate-lamps circle"), light: ends(".gate-light") };
  });
  // Finished animations that keep nothing are gone from getAnimations: lamps may be fewer.
  check(`${label}: the arches are open within 1 s, then come lamps and light`, times.arches.length === 7 && Math.max(...times.arches.map((t) => t.end)) <= 1000
    && [...times.lamps, ...times.light].every((t) => t.start >= 1000), JSON.stringify({ arches: Math.max(...times.arches.map((t) => t.end)), light: times.light[0]?.start }));
  const search = await page.locator("#q:visible").boundingBox();
  const title = await page.locator("#sections-title").boundingBox();
  check(`${label}: search and the title of the sections are on the first screen`, search.y + search.height < height && title.y + title.height <= height, `title ends at ${Math.round(title.y + title.height)} of ${height}`);
  const gate = () => page.evaluate(() => { const d = document.querySelector(".gate-door"); return { width: d.getBoundingClientRect().width, mist: Number(getComputedStyle(d.querySelector("picture"), "::after").opacity) }; });
  await page.waitForTimeout(1300);
  const before = await gate();
  await page.mouse.wheel(0, 250);
  await page.waitForTimeout(400);
  const after = await gate();
  check(`${label}: scrolling makes the arch larger and the photo clearer`, after.width > before.width * 1.05 && after.mist < before.mist * 0.8, `${Math.round(before.width)} -> ${Math.round(after.width)} px, mist ${before.mist.toFixed(2)} -> ${after.mist.toFixed(2)}`);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(400);
  const most = (await gate()).width / before.width;
  check(`${label}: the photo never grows more than 1.3 times`, most > 1.25 && most <= 1.301, most.toFixed(2));
  await page.evaluate(() => scrollTo(0, 0));
  const doors = await page.locator("a.door").evaluateAll((all) => new Set(all.map((a) => Math.round(a.getBoundingClientRect().left))).size);
  check(`${label}: ${width < 1024 ? 2 : 3} wide doors on a line`, doors === (width < 1024 ? 2 : 3));

  for (const what of ["way", "windows"]) {
    check(`${label}: ${what} waits in the dark, lights up in view`, (await lit(page, what)) === "no" && (await bring(page, what), (await lit(page, what)) === "yes"));
  }
  // The map: every shop of both floors gets its own way.
  await bring(page, "way");
  const map = page.locator("[data-way]:visible");
  const ways = new Set();
  let ok = true;
  for (const second of [false, true]) {
    if (second) await map.getByRole("button", { name: floors[locale] }).click();
    const shops = map.locator("a.way-shop:visible");
    for (let i = 0; i < await shops.count(); i++) {
      const name = await shops.nth(i).getAttribute("aria-label");
      await shops.nth(i).click();
      ways.add(await map.locator(".way-route:visible path").getAttribute("d"));
      ok &&= (await map.locator('[aria-live="polite"]').innerText()).startsWith(name) && (await shops.nth(i).getAttribute("aria-current")) === "true";
    }
  }
  check(`${label}: a press on each of the 12 shops draws a way of its own and names it`, ok && ways.size === 12, `${ways.size} ways`);
  const letters = await map.locator(".way-shop text:visible").evaluateAll((all) => Math.min(...all.map((e) => parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a)));
  const inside = await map.locator("a.way-shop:visible").evaluateAll((all) => all.every((a) => { const r = a.querySelector("rect").getBoundingClientRect(); return [...a.querySelectorAll("text")].every((t) => { const b = t.getBoundingClientRect(); return b.left > r.left && b.right < r.right && !t.textContent.includes("…"); }); }));
  check(`${label}: shop names on the map are at least 12 px and fit their places`, letters >= 12 && inside, `${letters.toFixed(1)} px`);
  await bring(page, "big");
  // In the list every mark, a percent or the gift, has one size and one colour.
  const marks = await page.locator('section[aria-labelledby="promotions-title"] li a > span:first-child').evaluateAll((all) => all.map((e) => ({ size: parseFloat(getComputedStyle(e).fontSize), look: getComputedStyle(e).fontSize + getComputedStyle(e).color, photo: e.nextElementSibling.querySelector("img")?.naturalWidth > 0, gift: e.querySelector("svg")?.getBoundingClientRect().height ?? null, text: e.textContent })));
  check(`${label}: a promotion without a percent has a gift, as large and green as the percents, and each shop its photo`, new Set(marks.map((m) => m.look)).size === 1 && marks.every((m) => m.photo) && marks.every((m) => (m.gift ? Math.abs(m.gift - m.size) < 1 : /^(−\d+%|\d\+\d)$/.test(m.text))), marks.map((m) => m.text || "gift").join(" "));
  check(`${label}: the page stays while choosing`, new URL(page.url()).pathname === `/${locale}`);
  check(`${label}: nothing scrolls sideways`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  if (SHOTS) {
    for (const what of ["doors", "big"]) await bring(page, what);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOTS}/home-${width}-${locale}.png`, fullPage: true });
  }

  // A door: the arch grows, the section opens, nothing is left on top.
  const door = page.locator('a.door[href$="/sections/oyoq-kiyim"]:visible');
  await door.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await door.click();
  await page.locator(".door-curtain").waitFor();
  await page.waitForURL(`**/${locale}/sections/oyoq-kiyim`);
  await page.locator('main:visible a[href*="/shops/"]').first().waitFor();
  await page.waitForFunction(() => !document.querySelector(".door-curtain"));
  check(`${label}: a door grows over the screen and opens the section`, (await page.evaluate(() => scrollY)) === 0);
  const room = await page.evaluate(() => { const s = document.querySelector("[data-section-stage]"); const i = s.querySelector("img"); return { photo: i.currentSrc.split("/").pop(), ok: i.naturalWidth > 0, name: s.querySelector("h1").textContent, header: getComputedStyle(document.querySelector("header a")).color, side: document.documentElement.scrollWidth - innerWidth }; });
  check(`${label}: the section has its own photo in the arch and a light header`, room.photo === "oyoq-kiyim.webp" && room.ok && room.header === "rgb(250, 247, 242)" && room.side <= 0, JSON.stringify(room));
  if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${SHOTS}/section-${width}-${locale}.png`, fullPage: true }); }
  await page.goBack();
  await page.locator("[data-gate]:visible").waitFor();
  check(`${label}: Back returns to the home page with a light header`, (await page.locator(".door-curtain").count()) === 0
    && (await page.evaluate(() => getComputedStyle(document.querySelector("header a")).color)) === "rgb(250, 247, 242)");
  check(`${label}: no errors in the browser`, page.errors.length === 0, page.errors[0]);
  await page.context().close();
}

const phone = { viewport: { width: 360, height: 640 } };
try {
  await Promise.all([walk(360, 640, "uz"), walk(1280, 800, "ru")]);
  await Promise.all([walk(360, 640, "ru"), walk(1280, 800, "uz")]);

  for (const locale of ["uz", "ru"]) {
    const page = await open({ ...phone, javaScriptEnabled: false }, `/${locale}`);
    await page.waitForTimeout(2500);
    const shown = await Promise.all([".gate-door img", "a.door >> nth=5", "[data-big] a, [data-big] div", ".way-floor >> nth=0", ".way-floor >> nth=1", ".way-route >> nth=1", ".window >> nth=0", "#q"].map((s) => page.locator(s).first().isVisible()));
    const dark = await page.locator('[data-lit="no"]').count();
    check(`no JavaScript, ${locale}: gate, doors, promotions, both floors with ways and windows are all there`, shown.every(Boolean) && dark === 0, shown.join());
    if (SHOTS && locale === "uz") await page.screenshot({ path: `${SHOTS}/home-nojs.png`, fullPage: true });
  }

  const calm = await open({ ...phone, reducedMotion: "reduce" }, "/uz");
  const moving = () => calm.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  let most = await moving();
  for (let y = 0; y < 3200; y += 400) { await calm.mouse.wheel(0, 400); await calm.waitForTimeout(80); most = Math.max(most, await moving()); }
  check("reduced motion: nothing moves or waits in the dark", most === 0 && (await calm.locator('[data-lit="no"]').count()) === 0 && (await calm.evaluate(() => document.querySelector("[data-gate]").style.length)) === 0, `${most} moving`);
  await calm.locator('a.door[href$="/sections/bolalar"]').click();
  await calm.waitForURL("**/sections/bolalar");
  check("reduced motion: a door is a plain link", (await calm.locator(".door-curtain").count()) === 0);
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
}
await browser.close();
process.exit(failed ? 1 : 0);
