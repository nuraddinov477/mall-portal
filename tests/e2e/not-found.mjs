// Browser check of wrong addresses: our own page in the right language, with the logo and a
// button to the home page, on a 360 px phone and a 1280 px computer. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:notfound
// BASE_URL may be the live site or a preview: counting is blocked. Optional: SHOTS, CHROME_PATH.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const TITLE = { uz: "Sahifa topilmadi", ru: "Страница не найдена" };
// Address, and the language its page must have. An address without a language gets Uzbek, or the
// language the visitor used last. A new shop name every time: the first visit must be a 404 too.
const shop = `yoq-${Date.now()}`;
const WRONG = [
  ["/yoq-sahifa", "uz"], ["/index.html", "uz"], [`/uz/shops/${shop}`, "uz"], ["/uz/sections/yoq", "uz"], ["/uz/yoq-sahifa", "uz"],
  ["/ru/net/takoy", "ru"], ["/ru/promotions/1", "ru"], ["/ru/index.php", "ru"], ["/yoq-sahifa", "ru"],
];
const RIGHT = ["/uz", "/ru/shops", "/uz/shops/qadam", "/ru/map"];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let failed = 0;
const check = (name, ok, info = "") => {
  if (!ok) failed++;
  console.log(ok ? "PASS " : "FAIL ", name, info);
};

async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  // Never count our own visits (docs/lessons.md, 2026-12-23).
  await context.route("**/api/track", (route) => route.abort());
  return context.newPage();
}

await Promise.all([[360, 640], [1280, 800]].map(async ([width, height]) => {
  const page = await open(width, height);
  for (const [path, locale] of WRONG.map(([p, l]) => [p.replace(shop, `${shop}-${width}`), l])) {
    const response = await page.goto(BASE + path, { waitUntil: "networkidle" });
    const seen = await page.evaluate(() => {
      const visible = (e) => { const b = e?.getBoundingClientRect(); return Boolean(b && b.width > 0 && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth); };
      return {
        lang: document.documentElement.lang,
        title: document.querySelector("h1")?.textContent,
        logo: visible(document.querySelector("header a svg")),
        button: visible(document.querySelector("main a")),
        side: document.documentElement.scrollWidth - innerWidth,
        look: Boolean(document.querySelector("[data-page-top] .room-arch svg") && document.querySelector("footer")) && getComputedStyle(document.querySelector("header a")).color === "rgb(250, 247, 242)",
        strip: getComputedStyle(document.querySelector("header").parentElement).backgroundColor !== getComputedStyle(document.querySelector("footer") ?? document.body).backgroundColor,
        bar: document.querySelector('meta[name="theme-color"]')?.content,
      };
    });
    const ok = response.status() === 404 && seen.lang === locale && seen.title === TITLE[locale] && seen.logo && seen.button && seen.side <= 0 && seen.look && !seen.strip && seen.bar === "#052a20";
    check(`${width} px ${path}: our page in "${locale}"`, ok, ok ? "" : JSON.stringify({ status: response.status(), ...seen }));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/not-found-${width}${path.replaceAll("/", "-")}.png` });
  }
  await page.locator("main a").click();
  await page.waitForURL(`${BASE}/ru`);
  check(`${width} px: the button opens the home page in the same language`, (await page.locator("main #q").count()) === 1);
  for (const path of RIGHT) check(`${width} px ${path} still opens`, (await page.goto(BASE + path)).status() === 200);
}));

await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
