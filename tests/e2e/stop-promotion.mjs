// Browser check of F39: stop an approved promotion, bring it back and correct it, by both
// roles, on a 360 px phone and a 1280 px computer.
// It writes promotions and test users, so it refuses to run against anything but a local
// Supabase (npx supabase start, needs Docker). Give the app and this script the same local
// NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY and CRON_SECRET.
//   npm run build && npx next start -p 3100   then   npm run e2e:stop
// Optional: BASE_URL, CHROME_PATH, SHOTS=<folder> for screenshots.
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright-core";
import { removeTestUsers } from "./cleanup.mjs";

const file = new URL("../../.env.local", import.meta.url);
const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)) : [];
const env = { ...Object.fromEntries(lines.map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1).trim()])), ...process.env };
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(env.NEXT_PUBLIC_SUPABASE_URL ?? "")) {
  console.error("Refused: this check writes to the database, and NEXT_PUBLIC_SUPABASE_URL is not a local one.");
  process.exit(1);
}
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const stamp = Date.now();
const day = (offset) => new Date(stamp + 5 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10); // Tashkent
const text = {
  uz: { login: "Kirish", stop: "To'xtatish", restore: "Qaytarish", edit: "Tuzatish", save: "Saqlash", stopped: "to'xtatilgan", log: "tasdiqlangan → to'xtatilgan", dates: "Sanalar noto'g'ri." },
  ru: { login: "Войти", stop: "Остановить", restore: "Вернуть", edit: "Исправить", save: "Сохранить", stopped: "остановлена", log: "подтверждена → остановлена", dates: "Неверные даты." },
};
const ids = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });

// Where a visitor meets a promotion: the home page, the promotions page and its shop's page, in both
// languages. One request each, no waiting: "at once" means the very next visit.
async function pagesWith(terms, slug) {
  const paths = ["uz", "ru"].flatMap((l) => [`/${l}`, `/${l}/promotions`, `/${l}/shops/${slug}`]);
  const html = await Promise.all(paths.map(async (path) => (await fetch(BASE + path)).text()));
  return html.filter((page) => page.includes(terms)).length;
}

async function scenario(role, width, height, locale, shop) {
  const t = text[locale];
  const label = `${role}, ${width} px, ${locale}`;
  const terms = `E2E ${role} ${width} ${stamp}`;
  const { data: rows, error } = await admin.from("promotions").insert([
    { shop_id: shop.id, terms_uz: terms, source_lang: "uz", starts_on: day(-1), ends_on: day(5), status: "approved" },
    { shop_id: shop.id, terms_uz: `${terms} kutmoqda`, source_lang: "uz", starts_on: day(-1), ends_on: day(5), status: "pending" },
  ]).select("id, status");
  if (error) throw error;
  ids.push(...rows.map((r) => r.id));
  const approved = rows.find((r) => r.status === "approved").id;
  const waiting = rows.find((r) => r.status === "pending").id;
  await fetch(`${BASE}/api/cron`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } }); // the site learns about the test rows

  const user = { email: `e2e-stop-${role}-${width}-${stamp}@example.com`, password: crypto.randomUUID() };
  const { data: created, error: userError } = await admin.auth.admin.createUser({ ...user, email_confirm: true });
  if (userError) throw userError;
  const { error: staffError } = await admin.from("staff").insert({ user_id: created.user.id, role });
  if (staffError) throw staffError;

  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  page.setDefaultTimeout(15000);
  const broken = [];
  page.on("pageerror", (e) => broken.push(e.message));
  await page.goto(`${BASE}/${locale}/admin/login`);
  await page.fill('input[name="email"]', user.email);
  await page.fill('input[name="password"]', user.password);
  await page.click(`button:has-text("${t.login}")`);
  await page.waitForURL(new RegExp(`/${locale}/admin$`));
  await page.goto(`${BASE}/${locale}/admin/promotions`);
  const card = page.locator(`article:has(input[name="id"][value="${approved}"])`);
  const press = async (name) => { await card.getByRole("button", { name, exact: true }).click(); await card.getByRole("status").waitFor(); };
  const shot = (name) => SHOTS && card.screenshot({ path: `${SHOTS}/stop-${name}-${role}-${width}.png` });
  const side = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  check(`${label}: before, the promotion is on the site`, (await pagesWith(terms, shop.slug)) === 6);
  await shot("before");
  await press(t.stop);
  const left = await pagesWith(terms, shop.slug);
  check(`${label}: stopped, gone from the home, promotions and shop pages at once`, left === 0, `${left} of 6 pages still show it`);
  check(`${label}: the panel shows it as stopped, with a button to bring it back`,
    (await card.innerText()).includes(t.stopped) && (await card.getByRole("button", { name: t.restore }).isVisible()));
  await shot("stopped");

  await card.getByRole("button", { name: t.restore, exact: true }).click();
  await card.getByRole("button", { name: t.stop, exact: true }).waitFor();
  check(`${label}: brought back, on all pages again`, (await pagesWith(terms, shop.slug)) === 6);

  // A wrong date is refused and nothing typed is lost.
  await card.locator("summary").click();
  await card.locator('textarea[name="terms_uz"]').fill(`${terms} tuzatildi`);
  await card.locator('input[name="starts_on"]').fill(day(4));
  await card.locator('input[name="ends_on"]').fill(day(2));
  await card.getByRole("button", { name: t.save, exact: true }).click();
  await card.getByRole("alert").waitFor();
  check(`${label}: wrong dates are refused, the typed text stays`,
    (await card.getByRole("alert").innerText()) === t.dates && (await card.locator('textarea[name="terms_uz"]').inputValue()) === `${terms} tuzatildi`);
  check(`${label}: nothing scrolls sideways with the form open`, (await side()) <= 0, `${await side()} px`);
  await shot("form");

  await card.locator('input[name="starts_on"]').fill(day(0));
  await card.locator('input[name="ends_on"]').fill(day(2));
  await card.getByRole("button", { name: t.save, exact: true }).click();
  await card.getByRole("status").waitFor();
  const shown = await (await fetch(`${BASE}/uz/promotions`)).text();
  check(`${label}: the new text and last day are on the site`,
    (await pagesWith(`${terms} tuzatildi`, shop.slug)) === 6 && shown.includes(day(2).split("-").reverse().join(".")));
  check(`${label}: the form closes after saving`, !(await card.locator('textarea[name="terms_uz"]').isVisible()));

  const form = page.locator(`form:has(input[name="id"][value="${waiting}"])`);
  check(`${label}: a waiting promotion is still only approved or rejected`,
    (await form.locator("button").count()) === 2 && (await form.locator('button[value="approve"]').isVisible()) && (await form.locator('button[value="reject"]').isVisible()));

  await page.goto(`${BASE}/${locale}/admin/log`);
  check(`${label}: the log says who stopped it`, (await page.locator("li", { hasText: `#${approved} ` }).filter({ hasText: t.log }).filter({ hasText: user.email }).count()) === 1);
  check(`${label}: no errors in the browser`, broken.length === 0, broken[0]);
  await page.context().close();
}

try {
  const { data: shops, error } = await admin.from("shops").select("id, slug").eq("is_hidden", false).order("id").limit(4);
  if (error) throw error;
  // One after another: each step looks at the site right after a click.
  await scenario("superadmin", 1280, 800, "uz", shops[0]);
  await scenario("superadmin", 360, 640, "ru", shops[1]);
  await scenario("content_manager", 360, 640, "uz", shops[2]);
  await scenario("content_manager", 1280, 800, "ru", shops[3]);
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
} finally {
  await browser.close();
  if (ids.length) {
    const { error } = await admin.from("promotions").delete().in("id", ids);
    check("test promotions removed", !error, error?.message);
  }
  check("test users removed", await removeTestUsers(admin));
}
process.exit(failed ? 1 : 0);
