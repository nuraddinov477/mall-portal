// Browser check of the copy buttons for a shopkeeper invite (0.4.2) with the Supabase project in
// .env.local. It creates one invite and a test superadmin, and removes both.
//   TELEGRAM_BOT_USERNAME=test_bot npx next start -p 3100   then   npm run e2e:invite   (optional: BASE_URL, CHROME_PATH, SHOT)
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
const user = { email: `e2e-invite-${stamp}@example.com`, password: crypto.randomUUID() };
const name = `e2e ${stamp}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
try {
  const { data: created, error: userErr } = await admin.auth.admin.createUser({ ...user, email_confirm: true });
  if (userErr) throw userErr;
  const { error: staffErr } = await admin.from("staff").insert({ user_id: created.user.id, role: "superadmin" });
  if (staffErr) throw staffErr;

  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(`${BASE}/uz/admin/login`);
  await page.fill('input[name="email"]', user.email);
  await page.fill('input[name="password"]', user.password);
  await page.click('button:has-text("Kirish")');
  await page.waitForURL(/\/uz\/admin$/);
  await page.goto(`${BASE}/uz/admin/access`);
  await page.fill('input[name="display_name"]', name);
  await page.click('button:has-text("Taklif havolasini yaratish")');
  const buttons = page.locator('[role="status"] button');
  await buttons.nth(1).waitFor();
  const copied = async (n) => {
    await buttons.nth(n).click();
    await page.locator('[role="status"] button:text-is("Nusxalandi")').first().waitFor();
    return page.evaluate(() => navigator.clipboard.readText());
  };
  const link = await copied(0);
  const command = await copied(1);
  check("the link is copied", /^https:\/\/t\.me\/\w+\?start=[\w-]{22}$/.test(link));
  check("the command is copied, with the same code", command === `/start ${link.split("start=")[1]}`);
  if (process.env.SHOT) await page.locator('[role="status"]').first().screenshot({ path: process.env.SHOT });
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
} finally {
  await browser.close();
  const { error } = await admin.from("tenants").delete().eq("display_name", name);
  check("test invite removed", !error, error?.message);
  check("test user removed", await removeTestUsers(admin));
}
process.exit(failed ? 1 : 0);
