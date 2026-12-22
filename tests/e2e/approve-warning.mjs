// Browser check of the "one language is missing" question (0.4.1) with the Supabase project in
// .env.local. It adds one waiting whole-mall promotion and a test user, and removes both.
// The promotion ends today and carries both languages when it is approved for a moment.
//   npx next start -p 3100   then   npm run e2e:approve   (optional: BASE_URL, CHROME_PATH)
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
const stamp = Date.now();
const user = { email: `e2e-approve-${stamp}@example.com`, password: crypto.randomUUID() };
const today = new Date(stamp + 5 * 3600e3).toISOString().slice(0, 10);
let id;
const status = async () => (await admin.from("promotions").select("status").eq("id", id).single()).data?.status;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
try {
  const { data: promo, error } = await admin.from("promotions")
    .insert({ terms_uz: `e2e ${stamp}`, source_lang: "uz", starts_on: today, ends_on: today }).select("id").single();
  if (error) throw error;
  id = promo.id;
  const { data: created, error: userErr } = await admin.auth.admin.createUser({ ...user, email_confirm: true });
  if (userErr) throw userErr;
  const { error: staffErr } = await admin.from("staff").insert({ user_id: created.user.id, role: "content_manager" });
  if (staffErr) throw staffErr;

  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.setDefaultTimeout(15000);
  const asked = [];
  page.on("dialog", (d) => { asked.push(d.message()); return d.dismiss(); }); // always "Cancel"
  await page.goto(`${BASE}/uz/admin/login`);
  await page.fill('input[name="email"]', user.email);
  await page.fill('input[name="password"]', user.password);
  await page.click('button:has-text("Kirish")');
  await page.waitForURL(/\/uz\/admin$/);
  await page.goto(`${BASE}/uz/admin/promotions`);
  const form = page.locator(`form:has(input[name="id"][value="${id}"])`);
  await form.locator('button[value="approve"]').click();
  await page.waitForTimeout(1500);
  check("approving without Russian asks first", asked.length === 1 && asked[0].startsWith("Ruscha matn yo'q"), asked[0]);
  check("Cancel keeps it waiting", (await status()) === "pending");
  await form.locator('textarea[name="terms_ru"]').fill(`e2e ru ${stamp}`);
  await form.locator('button[value="approve"]').click();
  await page.waitForURL(/done=1/);
  check("with both languages it is approved without a question", asked.length === 1 && (await status()) === "approved");
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
} finally {
  await browser.close();
  if (id) {
    const { error } = await admin.from("promotions").delete().eq("id", id);
    check("test promotion removed", !error, error?.message);
  }
  check("test user removed", await removeTestUsers(admin));
}
process.exit(failed ? 1 : 0);
