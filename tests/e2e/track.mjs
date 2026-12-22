// Browser check of the anonymous counters (Stage 3.1; F31, F32): each action sends exactly one
// request to /api/track. It writes nothing: outside production the endpoint does not count.
//   npx next start -p 3100   then   npm run e2e:track   (optional: BASE_URL, CHROME_PATH)
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let failed = 0;
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.setDefaultTimeout(8000);
let sent = [];
page.on("request", (r) => { if (r.url().endsWith("/api/track")) sent.push(r.postDataBuffer()?.toString() ?? ""); });
const statuses = [];
page.on("response", (r) => { if (r.url().endsWith("/api/track")) statuses.push(r.status()); });

async function step(name, action, expected, wait = 700) {
  sent = [];
  await action();
  await page.waitForTimeout(wait);
  const got = sent.map((b) => { const e = JSON.parse(b); return `${e.metric} ${e.key}`.trim(); }).sort();
  const ok = JSON.stringify(got) === JSON.stringify([...expected].sort());
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${JSON.stringify(got)}`);
}
// A tel: link must not really open anything in the test; the click handler still runs.
await page.addInitScript(() => addEventListener("click", (e) => { if (e.target.closest?.('a[href^="tel:"]')) e.preventDefault(); }));

try {
  await step("QR code opens the home page", () => page.goto(`${BASE}/?qr=kirish`), ["visit", "qr kirish"]);
  await step("reload is the same visit", () => page.reload(), []);
  await step("mall phone button", () => page.locator('a[href^="tel:"]:visible').first().click(), ["contact mall"]);
  await step("search from the home page", async () => {
    await page.fill("#q", "qadam");
    await page.press("#q", "Enter");
    await page.waitForURL(/\/shops\?q=/);
  }, ["search shop:qadam"], 2500);
  await step("typing a search letter by letter counts once", () =>
    page.locator("#shop-search:visible").pressSequentially("zzz", { delay: 80 }), ["search none"], 2200);
  await step("leaving right after typing still counts", async () => {
    await page.locator("#shop-search:visible").fill("qadam");
    await page.locator('a[href$="/shops/qadam"]:visible').first().click();
    await page.waitForURL(/\/shops\/qadam$/);
  }, ["search shop:qadam", "shop qadam"], 2200);
  await step("shop phone button", () => page.locator('a[href^="tel:"]:visible').first().click(), ["contact qadam"]);
  await step("promotions page", () => page.goto(`${BASE}/uz/promotions`), ["promotion"]);
  const bad = statuses.filter((s) => s !== 204);
  if (bad.length) failed++;
  console.log(`${bad.length ? "FAIL" : "PASS"}  every answer is 204  (${statuses.length})`);
  const post = (body, headers = {}) => fetch(`${BASE}/api/track`, { method: "POST", body, headers }).then((r) => r.status);
  const codes = [await post("{}"), await post("x".repeat(5000)), await post('{"metric":"visit","key":""}', { "sec-fetch-site": "cross-site" })];
  const ok = JSON.stringify(codes) === "[400,400,403]";
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  bad and foreign requests are refused  ${codes}`);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
