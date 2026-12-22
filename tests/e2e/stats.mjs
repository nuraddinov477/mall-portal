// End-to-end check of the counters and the report (Stage 3; F31-F33) with the Supabase project in
// .env.local: every action done once adds 1 in the database and shows in the panel per period.
// It works in the LIVE daily_stats table, so it refuses to start unless that table is empty,
// and it empties it again at the end.
//   TRACK_ANYWHERE=1 npx next start -p 3100   then   npm run e2e:stats   (optional: BASE_URL, CHROME_PATH, SHOT)
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright-core";
import { removeTestUsers } from "./cleanup.mjs";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const env = Object.fromEntries(
  readFileSync(new URL("../../.env.local", import.meta.url), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]),
);
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const day = (offset) => new Date(Date.now() + 5 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10); // Tashkent

const { count, error } = await admin.from("daily_stats").select("day", { head: true, count: "exact" });
if (error || count !== 0) {
  console.log(`Not started: daily_stats has ${count ?? "unknown"} rows. Real numbers are never touched.`);
  process.exit(1);
}

const stamp = Date.now();
const user = { email: `e2e-stats-${stamp}@example.com`, password: crypto.randomUUID() };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
try {
  const actions = [["visit", ""], ["qr", "kirish"], ["qr", "lift-1"], ["search", "none"], ["search", "shop:qadam"], ["shop", "qadam"], ["contact", "mall"], ["promotion", ""]];
  const codes = await Promise.all(actions.map(([metric, key]) => fetch(`${BASE}/api/track`, { method: "POST", body: JSON.stringify({ metric, key }) }).then((r) => r.status)));
  check("every action is accepted", codes.every((c) => c === 204), codes.join(","));
  const { data: rows } = await admin.from("daily_stats").select("day, metric, key, hits");
  check("each action done once adds exactly 1, QR codes apart", rows.length === actions.length && rows.every((r) => r.hits === 1 && r.day === day(0)));
  const fake = await fetch(`${BASE}/api/track`, { method: "POST", body: '{"metric":"qr","key":"fake"}' });
  check("a made-up QR code is refused", fake.status === 400, String(fake.status));

  // Older days, to tell the three periods apart: 1 today, +10 within the week, +100 within the month, one too old.
  const { error: insErr } = await admin.from("daily_stats").insert([[-6, 10], [-29, 100], [-30, 1000]].map(([d, hits]) => ({ day: day(d), metric: "visit", key: "", hits })));
  if (insErr) throw insErr;

  const { data: created, error: userErr } = await admin.auth.admin.createUser({ ...user, email_confirm: true });
  if (userErr) throw userErr;
  const { error: staffErr } = await admin.from("staff").insert({ user_id: created.user.id, role: "content_manager" });
  if (staffErr) throw staffErr;

  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.setDefaultTimeout(15000);
  await page.goto(`${BASE}/uz/admin/stats`);
  await page.waitForURL(/admin\/login/);
  check("not signed in: the report sends you to the login page", true);
  await page.fill('input[name="email"]', user.email);
  await page.fill('input[name="password"]', user.password);
  await page.click('button:has-text("Kirish")');
  await page.waitForURL(/\/uz\/admin$/);
  await page.locator('a[href="/uz/admin/stats"]').click();
  const visits = page.locator('[data-metric="visit"] dd:visible');
  const shows = async (n) => { await page.locator('[data-metric="visit"] dd:visible', { hasText: new RegExp(`^${n}$`) }).waitFor().catch(() => {}); return visits.textContent(); };
  for (const [label, n] of [["Bugun", "1"], ["Oxirgi 7 kun", "11"], ["Oxirgi 30 kun", "111"]]) {
    await page.locator(`a:visible:text-is("${label}")`).click();
    const got = await shows(n);
    check(`${label}: ${n} visits`, got === n, got ?? "");
  }
  const text = await page.locator("main:visible").innerText();
  check("QR names, shop name and 'nothing found' are readable", ["Asosiy kirish", "1-qavat lifti", "Qadam", "Hech narsa topilmadi", "Markazning o'zi"].every((s) => text.includes(s)));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });
  await page.goto(`${BASE}/ru/admin/stats?period=week`);
  check("the report is in Russian too", (await page.locator("main:visible").innerText()).includes("Посещения сайта"));
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
} finally {
  await browser.close();
  // The table was empty at the start, so everything in it is ours.
  const { error: delErr } = await admin.from("daily_stats").delete().gte("day", "2000-01-01");
  check("test numbers removed", !delErr, delErr?.message);
  check("test user removed", await removeTestUsers(admin));
}
process.exit(failed ? 1 : 0);
