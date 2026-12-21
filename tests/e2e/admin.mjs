// End-to-end check of the admin login (Stage 2.2) in a real browser, against a
// running app and the Supabase project in .env.local. It creates a test
// superadmin with the secret key, adds a content manager through the panel,
// and deletes every test user at the end. Not part of `npm test` (it needs the
// live project and a browser).
//
//   npm run build && npx next start -p 3100     (Node 20: NODE_OPTIONS=--experimental-websocket)
//   npm run e2e:admin                            (optional: BASE_URL, CHROME_PATH)
// Runs about 6 sign-ins: wait a minute between runs, or Supabase rate limits
// make it fail with "fetch failed" or a timeout.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright-core";
import { removeTestUsers } from "./cleanup.mjs";

const envFile = new URL("../../.env.local", import.meta.url);
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const CHROME = process.env.CHROME_PATH;
const env = Object.fromEntries(
  readFileSync(envFile, "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]),
);
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const stamp = Date.now();
const SUPER = { email: `e2e-super-${stamp}@example.com`, password: `E2e-super-${stamp}-x` };
const CM_EMAIL = `e2e-cm-${stamp}@example.com`;
const CM_NEW_PASSWORD = `E2e-cm-new-${stamp}`;
const created = [];
const results = [];
const check = (name, ok, extra = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  (" + extra + ")" : ""}`);
};

async function login(page, email, password) {
  await page.goto(`${BASE}/uz/admin/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button:has-text("Kirish")');
  // Done when the page leaves the login form or shows the form's error.
  await Promise.race([
    page.waitForURL((url) => !url.pathname.endsWith("/admin/login"), { timeout: 15000 }),
    page.locator('p[role="alert"]').waitFor({ timeout: 15000 }),
  ]).catch(() => {});
  await page.waitForLoadState("networkidle");
}

const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
try {
  // Test superadmin, made with the secret key like scripts/grant-superadmin.mjs.
  const { data: su, error: suErr } = await admin.auth.admin.createUser({ ...SUPER, email_confirm: true });
  if (suErr) throw suErr;
  created.push(su.user.id);
  const { error: staffErr } = await admin.from("staff").insert({ user_id: su.user.id, role: "superadmin" });
  if (staffErr) throw staffErr;

  // 1. Not signed in: the panel sends you to the login page.
  let ctx = await browser.newContext();
  let page = await ctx.newPage();
  await page.goto(`${BASE}/uz/admin/access`);
  check("not signed in → /uz/admin/login", page.url().endsWith("/uz/admin/login"), page.url());

  // 2. Wrong password: generic error, still on login.
  await login(page, SUPER.email, "wrong-password-123");
  const err = await page.locator('p[role="alert"]').textContent().catch(() => "");
  check("wrong password → error message", page.url().endsWith("/uz/admin/login") && /noto'g'ri/.test(err ?? ""));

  // 3. Superadmin signs in and sees the home page with the access link.
  await login(page, SUPER.email, SUPER.password);
  check("superadmin sign in → /uz/admin", page.url().endsWith("/uz/admin"), page.url());
  check("superadmin sees 'Kirish huquqlari' link", (await page.locator('a[href="/uz/admin/access"]').count()) > 0);

  // 4. Superadmin adds a content manager and gets a temporary password.
  await page.goto(`${BASE}/uz/admin/access`);
  await page.fill('input[name="email"]', CM_EMAIL);
  await page.selectOption('select[name="role"]', "content_manager");
  await page.click('button[type="submit"]:has-text("Qo\'shish")');
  await page.locator('[role="status"]').waitFor({ timeout: 15000 });
  const tempPassword = (await page.locator('[role="status"] .font-mono').textContent())?.trim() ?? "";
  check("content manager added, temporary password shown", /^[A-HJ-NP-Za-km-z2-9]{16}$/.test(tempPassword));
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const cm = list.users.find((u) => u.email === CM_EMAIL);
  if (cm) created.push(cm.id);
  await page.reload();
  check("staff list shows the new person", (await page.content()).includes(CM_EMAIL));
  await ctx.close();

  // 5. Content manager signs in with the temporary password → must change it first.
  ctx = await browser.newContext();
  page = await ctx.newPage();
  await login(page, CM_EMAIL, tempPassword);
  check("temporary password → /uz/admin/password", page.url().endsWith("/uz/admin/password"), page.url());
  await page.goto(`${BASE}/uz/admin`);
  await page.waitForURL(/\/uz\/admin\/password$/, { timeout: 10000 }).catch(() => {});
  check("other pages blocked until the password changes", page.url().endsWith("/uz/admin/password"), page.url());

  // 6. Changes the password → home page.
  await page.fill('input[name="password"]', CM_NEW_PASSWORD);
  await page.fill('input[name="repeat"]', CM_NEW_PASSWORD);
  // The header's sign-out button comes first on the page, so click the form's own button.
  await Promise.all([page.waitForURL(`${BASE}/uz/admin`, { timeout: 15000 }), page.click('button:has-text("Saqlash")')]);
  check("password changed → /uz/admin", page.url().endsWith("/uz/admin"), page.url());

  // 7. N13: the content manager types the access page address by hand.
  check("content manager has no 'Kirish huquqlari' link", (await page.locator('a[href="/uz/admin/access"]').count()) === 0);
  await page.goto(`${BASE}/uz/admin/access`);
  await page.waitForTimeout(2500);
  check("N13: content manager cannot open /uz/admin/access", !page.url().endsWith("/access") && (await page.locator('select[name="role"]').count()) === 0, page.url());

  // 8. New password works after signing out; the old temporary one does not.
  await ctx.clearCookies();
  await login(page, CM_EMAIL, tempPassword);
  check("old temporary password no longer works", page.url().endsWith("/uz/admin/login"));
  await login(page, CM_EMAIL, CM_NEW_PASSWORD);
  check("new password works", page.url().endsWith("/uz/admin"), page.url());
  await ctx.close();

  // 9. Superadmin revokes access → the content manager cannot sign in (F27).
  ctx = await browser.newContext();
  page = await ctx.newPage();
  await login(page, SUPER.email, SUPER.password);
  await page.goto(`${BASE}/uz/admin/access`);
  const row = page.locator("li", { hasText: CM_EMAIL });
  await Promise.all([page.waitForLoadState("networkidle"), row.locator('button:has-text("Huquqni olish")').click()]);
  await page.waitForTimeout(1500);
  check("revoked person shows as revoked", (await page.locator("li", { hasText: CM_EMAIL }).textContent())?.includes("huquqi olingan") ?? false);
  await ctx.close();
  ctx = await browser.newContext();
  page = await ctx.newPage();
  await login(page, CM_EMAIL, CM_NEW_PASSWORD);
  check("revoked content manager cannot sign in", page.url().endsWith("/uz/admin/login"));

  // 10. Russian version of the login page.
  await page.goto(`${BASE}/ru/admin`);
  check("/ru/admin → Russian login", page.url().endsWith("/ru/admin/login") && (await page.content()).includes("Вход в панель"));
  await ctx.close();
} catch (e) {
  check("script ran without errors", false, String(e?.message ?? e));
} finally {
  await browser.close().catch(() => {});
  if (!(await removeTestUsers(admin))) results.push({ name: "cleanup", ok: false });
  const failed = results.filter((r) => !r.ok).length;
  console.log(`${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
}
