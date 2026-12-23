// Browser check of the floor switch on the shop page (components/ShopFloorMap.tsx). Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:floors
// SHOTS=<folder> also saves screenshots.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let failed = 0;
const check = (name, ok, info = "") => {
  if (!ok) failed++;
  console.log(ok ? "PASS " : "FAIL ", name, info);
};
const RED = 'circle[fill="#c8321f"]';

// Qadam is on floor 1, so the other floor is floor 2.
const TEXT = {
  uz: { own: "1-qavat", other: "2-qavat", note: "Qadam 1-qavatda" },
  ru: { own: "1 этаж", other: "2 этаж", note: "Qadam: 1 этаж" },
};

async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  // Never count our own visits (docs/lessons.md, 2026-12-23).
  await context.route("**/api/track", (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return { page, errors };
}

async function oneCase(locale, width, height) {
  const name = `${locale} ${width}px:`;
  const text = TEXT[locale];
  const { page, errors } = await open(width, height);
  const url = `${BASE}/${locale}/shops/qadam`;
  await page.goto(url, { waitUntil: "networkidle" });

  const tab = (label) => page.locator("main [role=tab]:visible").filter({ hasText: label });
  const map = page.locator("main section svg[role=group]:visible");
  const note = page.locator("main [data-floor-note]:visible");
  const state = async () => ({
    selected: await page.locator("main [role=tab][aria-selected=true]:visible").evaluateAll((t) => t.map((x) => x.firstChild.textContent)),
    maps: await map.count(),
    label: await map.first().getAttribute("aria-label"),
    red: await map.locator(RED).count(),
    fills: await map.first().evaluate((e) => { let f = e; while (!f.className?.includes?.("overflow-hidden rounded-2xl")) f = f.parentElement; return Math.round((e.getBoundingClientRect().width / f.clientWidth) * 100); }),
    note: (await note.count()) ? await note.innerText() : "",
    box: await map.first().boundingBox(),
    overflow: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  });
  const isOwn = (s) => s.selected.join() === text.own && s.maps === 1 && s.label === text.own && s.red === 1 && s.note === "";
  const short = (s) => JSON.stringify({ ...s, box: s.box && [Math.round(s.box.y), Math.round(s.box.y + s.box.height)] });

  const first = await state();
  check(name + " opens on the shop's own floor with one red marker", isOwn(first), short(first));
  check(name + " the map fills its frame", first.fills >= 99, `${first.fills} %`);
  check(name + " red dot only on the shop's floor button",
    (await tab(text.own).locator("[data-shop-dot]").count()) === 1 && (await tab(text.other).locator("[data-shop-dot]").count()) === 0);
  const [tabBox, zoomBox] = [await tab(text.own).boundingBox(), await page.locator("main section button:not([role=tab]):visible").first().boundingBox()];
  check(name + " floor buttons are in the zoom row, on the left",
    Math.abs(tabBox.y - zoomBox.y) <= 3 && tabBox.x < zoomBox.x, `${Math.round(tabBox.y)} / ${Math.round(zoomBox.y)}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-${width}-own.png` });

  await page.evaluate(() => { window.samePage = true; });
  await tab(text.other).click();
  const other = await state();
  check(name + " other floor: its map, no red marker, the note",
    other.selected.join() === text.other && other.maps === 1 && other.label === text.other && other.red === 0 && other.note === text.note, short(other));
  check(name + " only the map changed: same page, map in the same place, no sideways scroll",
    page.url() === url && (await page.evaluate(() => window.samePage)) && Math.abs(other.box.y - first.box.y) < 1
      && Math.abs(other.box.height - first.box.height) < 1 && other.overflow <= 0 && first.overflow <= 0);
  const noteBox = await note.locator("span").boundingBox();
  const shopsTop = Math.min(...(await map.locator("a").evaluateAll((a) => a.map((x) => x.getBoundingClientRect().top))));
  check(name + " the note covers no shop", noteBox.y + noteBox.height <= shopsTop, `${Math.round(noteBox.y + noteBox.height)} / ${Math.round(shopsTop)}`);
  if (width < 1024) {
    check(name + " map and note are on the first screen", other.box.y + other.box.height <= height && noteBox.y + noteBox.height <= height,
      `map ${Math.round(other.box.y + other.box.height)}, note ${Math.round(noteBox.y + noteBox.height)} of ${height}`);
  }
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-${width}-other.png` });

  const link = map.locator("a").first();
  const href = await link.getAttribute("href");
  await link.click();
  await page.waitForURL("**" + href);
  await map.locator(RED).waitFor();
  const next = await state();
  check(name + " a shop on the other floor opens its page, on its own floor", next.label === text.other && next.red === 1 && next.note === "", href);

  await page.goBack();
  await page.waitForURL("**/shops/qadam");
  await page.waitForFunction((own) => [...document.querySelectorAll("main section svg[role=group]")].find((s) => s.getClientRects().length)?.getAttribute("aria-label") === own, text.own, { timeout: 5000 }).catch(() => {});
  const back = await state();
  check(name + " Back opens the shop's own floor again", isOwn(back), short(back));
  check(name + " no page errors", errors.length === 0, errors.join());
}

// Every shop: exactly one red marker on its own floor, none on any other.
async function everyShop() {
  const { page } = await open(360, 640);
  await page.goto(`${BASE}/uz/shops`, { waitUntil: "networkidle" });
  const hrefs = [...new Set(await page.locator('main a[href*="/shops/"]').evaluateAll((a) => a.map((x) => x.getAttribute("href"))))];
  const wrong = [];
  for (const href of hrefs) {
    await page.goto(BASE + href, { waitUntil: "networkidle" });
    for (const tab of await page.locator("main [role=tab]:visible").all()) {
      await tab.click();
      const own = (await tab.locator("[data-shop-dot]").count()) === 1;
      const red = await page.locator(`main section svg[role=group]:visible ${RED}`).count();
      if (red !== (own ? 1 : 0)) wrong.push(`${href} ${await tab.innerText()}: ${red}`);
    }
  }
  check(`all ${hrefs.length} shops: red marker on their own floor only`, hrefs.length > 0 && wrong.length === 0, wrong.join(", "));
}

// Narrow phones: both floor buttons are whole, nothing is cut off or scrolls (developer, 2026-12-23).
async function narrow(locale) {
  const { page } = await open(320, 640);
  await page.goto(`${BASE}/${locale}/shops/qadam`, { waitUntil: "networkidle" });
  for (const width of [320, 330, 345, 359, 360]) {
    await page.setViewportSize({ width, height: 640 });
    const row = await page.locator("main [role=tablist]:visible").evaluate((e) => ({ need: e.scrollWidth, have: e.clientWidth, page: document.documentElement.scrollWidth - innerWidth }));
    check(`${locale} ${width}px: floor buttons fit`, row.need <= row.have && row.page <= 0, JSON.stringify(row));
  }
  if (SHOTS) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.screenshot({ path: `${SHOTS}/${locale}-320.png` });
  }
}

const runs = [narrow("uz"), narrow("ru"), oneCase("uz", 360, 640), oneCase("ru", 360, 640), oneCase("uz", 1280, 800), oneCase("ru", 1280, 800), everyShop()];
for (const result of await Promise.allSettled(runs)) if (result.status === "rejected") check("run finished", false, result.reason.message);
await browser.close();
process.exit(failed ? 1 : 0);
