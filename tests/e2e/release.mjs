// Browser check of the 0.5.0 criteria (docs/STAGES.md, stage 4): logo, photos and search on a
// 360 px phone, current promotions on the home page, the share button. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:release
// SHOTS=<folder> also saves screenshots. BASE_URL may be the live site: counting is blocked.
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const env = Object.fromEntries(
  readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1).trim()]),
);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let failed = 0;
const check = (name, ok, info = "") => {
  if (!ok) failed++;
  console.log(ok ? "PASS " : "FAIL ", name, info);
};

async function open(width, height, init) {
  const context = await browser.newContext({ viewport: { width, height } });
  // Never count our own visits (docs/lessons.md, 2026-12-23).
  await context.route("**/api/track", (route) => route.abort());
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  return page;
}

// Lazy photos load only when they come near the screen.
async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 60)); }
    scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
}

async function pages(locale, width, height) {
  const page = await open(width, height);
  for (const path of ["", "/sections/oyoq-kiyim", "/shops", "/shops/qadam", "/map", "/promotions", "/privacy"]) {
    await page.goto(`${BASE}/${locale}${path}`, { waitUntil: "networkidle" });
    const first = await page.evaluate(() => {
      const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width }; };
      return { logo: box(document.querySelector("header a svg, header a img")), search: box(document.querySelector("main #q")) };
    });
    const onScreen = (b) => b && b.w > 0 && b.top >= 0 && b.left >= 0 && b.right <= width && b.bottom <= height;
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-${width}${path.replaceAll("/", "-") || "-home"}.png` });
    await scrollThrough(page);
    const all = await page.evaluate(() => ({
      broken: [...document.images].filter((i) => i.getClientRects().length && !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src),
      photos: [...document.images].filter((i) => i.getClientRects().length).length,
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    const problems = [
      !onScreen(first.logo) && "logo is not on the first screen",
      path === "" && !onScreen(first.search) && "search is not on the first screen",
      !["/map", "/privacy"].includes(path) && all.photos === 0 && "no photos",
      all.broken.length && `photos did not load: ${all.broken}`,
      all.overflow > 0 && `scrolls sideways by ${all.overflow} px`,
      page.errors.length && page.errors.join(),
    ].filter(Boolean);
    check(`${locale} ${width}px ${path || "home"}`, problems.length === 0,
      problems.join("; ") || `${all.photos} photos${path === "" ? `, search ends at ${Math.round(first.search.bottom)} of ${height} px` : ""}`);
  }
}

// What the database holds, ended and waiting promotions too, against what a visitor sees.
// The secret key only reads here: visitors' own key cannot see the ended ones.
async function promotions() {
  const get = async (path) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: process.env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SECRET_KEY } });
    if (!r.ok) throw new Error(`database answered ${r.status}`);
    return r.json();
  };
  const [rows, shops] = await Promise.all([get("promotions?select=shop_id,status,terms_uz,terms_ru,starts_on,ends_on&order=ends_on,id"), get("shops?select=id&is_hidden=eq.false")]);
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); // Tashkent
  const visible = new Set(shops.map((s) => s.id));
  const isCurrent = (p) => p.status === "approved" && p.starts_on <= today && p.ends_on >= today && (!p.shop_id || visible.has(p.shop_id));
  const flat = (text) => text.replace(/\s+/g, " ").trim();
  for (const locale of ["uz", "ru"]) {
    const terms = (p) => flat((locale === "uz" ? p.terms_uz || p.terms_ru : p.terms_ru || p.terms_uz) ?? "");
    const current = rows.filter(isCurrent).map(terms);
    const others = rows.filter((p) => !isCurrent(p)).map(terms).filter((x) => x && !current.includes(x));
    const page = await open(360, 640);
    await page.goto(`${BASE}/${locale}`, { waitUntil: "networkidle" });
    const text = flat(await page.locator('section[aria-labelledby="promotions-title"]:visible').innerText());
    check(`${locale}: the home page shows the current promotions`, current.length > 0 && current.slice(0, 5).every((x) => text.includes(x)), `${Math.min(current.length, 5)} of ${current.length}`);
    const whole = flat(await page.locator("main:visible").innerText());
    check(`${locale}: no ended, waiting or rejected promotion`, others.length > 0 && !others.some((x) => whole.includes(x)), `${others.length} in the database`);
  }
}

async function share(locale, copied) {
  const url = `${BASE}/${locale}/shops/qadam`;
  const button = (page) => page.locator("main button:visible").filter({ has: page.locator("[role=status]") });
  // A phone: its own share window opens with the shop's name and address.
  const phone = await open(360, 640, () => { navigator.share = async (data) => { window.shared = data; }; });
  await phone.goto(url, { waitUntil: "networkidle" });
  await button(phone).click();
  const shared = await phone.evaluate(() => window.shared);
  check(`${locale} share: the phone's window gets the shop and its address`, shared?.url === url && shared?.title === "Qadam", JSON.stringify(shared));
  // A browser without a share window: the address is copied and the button says so.
  const computer = await open(1280, 800, () => {
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { window.copied = text; } }, configurable: true });
  });
  await computer.goto(url, { waitUntil: "networkidle" });
  await button(computer).click();
  await computer.locator("[role=status]:visible", { hasText: copied }).waitFor({ timeout: 2000 }).catch(() => {});
  const said = await button(computer).innerText();
  check(`${locale} share: without a share window the address is copied`, (await computer.evaluate(() => window.copied)) === url && said.includes(copied), said);
}

const runs = [pages("uz", 360, 640), pages("ru", 360, 640), pages("uz", 1280, 800), pages("ru", 1280, 800), promotions(), share("uz", "Havola nusxalandi"), share("ru", "Ссылка скопирована")];
for (const result of await Promise.allSettled(runs)) if (result.status === "rejected") check("run finished", false, result.reason.message);
await browser.close();
process.exit(failed ? 1 : 0);
