// Browser check of F11 (a misspelled name) and F37 (a section on the map), on a 360 px phone
// and a 1280 px computer, in both languages. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:mapsearch
// BASE_URL may be the live site or a preview: counting is blocked. Optional: SHOTS, CHROME_PATH.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const text = {
  uz: { map: "Xaritada ko'rish", list: "Ro'yxatga qaytish", maybe: "Balki shuni qidirgandirsiz", none: "Yozilishini tekshiring" },
  ru: { map: "Показать на карте", list: "Вернуться к списку", maybe: "Возможно, вы искали", none: "Проверьте написание" },
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });

async function scenario(width, height, locale) {
  const t = text[locale];
  const label = `${width} px, ${locale}`;
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  page.setDefaultTimeout(15000);
  const broken = [];
  page.on("pageerror", (e) => broken.push(e.message));
  await page.route("**/api/track", (r) => r.abort());
  const side = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  await page.goto(`${BASE}/${locale}/shops`);
  const box = page.locator("#shop-search:visible");
  for (const [typed, slug] of [["Qaddam", "qadam"], ["gentelman", "gentleman"], ["каддам", "qadam"]]) {
    await box.fill(typed);
    const links = page.locator("[data-similar] a:visible");
    await links.first().waitFor();
    check(`${label}: "${typed}" suggests ${slug}`, (await links.count()) === 1 && (await links.first().getAttribute("href")).endsWith(`/shops/${slug}`) && (await page.getByText(t.maybe).isVisible()));
  }
  for (const typed of ["krasofka", "krosovka", "poyafzal", "kiyimm", "красовки"]) {
    await box.fill(typed);
    await page.locator("[data-similar] a:visible").first().waitFor();
    const count = await page.locator("[data-similar] a:visible").count();
    check(`${label}: "${typed}" suggests shops that sell it`, count >= 1 && count <= 5, `${count}`);
  }
  await box.fill("krossovka");
  await page.locator('main li a[href*="/shops/"]:visible').first().waitFor();
  check(`${label}: no guess when something is found`, (await page.locator("[data-similar]").count()) === 0 && !(await page.getByText(t.maybe).isVisible()));
  check(`${label}: search does not scroll sideways`, (await side()) <= 0);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/similar-${width}-${locale}.png` });
  await box.fill("😀");
  check(`${label}: an emoji finds nothing`, (await page.getByText(t.none).isVisible()) && (await page.locator('main a[href*="/shops/"]:visible').count()) === 0);

  await page.goto(`${BASE}/${locale}/sections/oyoq-kiyim`);
  const slugs = (hrefs) => hrefs.map((h) => h.split("/").pop()).sort().join();
  const listed = slugs(await page.locator('main li a[href*="/shops/"]:visible').evaluateAll((a) => a.map((x) => x.getAttribute("href"))));
  await page.getByRole("link", { name: t.map }).click();
  await page.waitForURL(/\/sections\/oyoq-kiyim\/map$/);
  const main = page.locator("main:visible");
  await main.getByRole("tab").first().waitFor();
  // Marked shops are the ones with the red dot, on all floors together.
  const marked = await main.locator('svg a[href*="/shops/"]:has(circle)').evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  check(`${label}: the map marks exactly the shops of the section`, listed.length > 0 && slugs(marked) === listed, `${slugs(marked)} / ${listed}`);
  check(`${label}: the first floor shown has a marked shop`, (await main.locator("svg a:has(circle):visible").count()) > 0);
  let total = 0;
  for (const tab of await main.getByRole("tab").all()) {
    await tab.click();
    const seen = await main.locator("svg a:has(circle):visible").count();
    check(`${label}: the number on "${await tab.innerText()}" is right`, (await tab.innerText()).endsWith(`(${seen})`));
    total += seen;
  }
  check(`${label}: together they are all of them`, total === listed.split(",").length);
  check(`${label}: the map does not scroll sideways`, (await side()) <= 0);
  await main.getByRole("tab").first().click();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/section-map-${width}-${locale}.png`, fullPage: true });
  await main.locator("svg a:has(circle):visible").first().click();
  await page.waitForURL(/\/shops\/[a-z0-9-]+$/);
  check(`${label}: a tap on a marked shop opens its page`, true);
  await page.goBack();
  await page.locator("main:visible").getByRole("link", { name: t.list }).click();
  await page.waitForURL(/\/sections\/oyoq-kiyim$/);
  check(`${label}: no errors in the browser`, broken.length === 0, broken[0]);
}

try {
  // Different windows do not touch each other, so both run at once.
  await Promise.all([scenario(360, 640, "uz"), scenario(1280, 800, "ru")]);
  await Promise.all([scenario(360, 640, "ru"), scenario(1280, 800, "uz")]);
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
}
await browser.close();
process.exit(failed ? 1 : 0);
