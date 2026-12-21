// End-to-end check of the shop and mall forms (Stage 2.3) in a real browser,
// against a running app and the Supabase project in .env.local. A test content
// manager adds a test shop, sees it on the site at once (updateTag), hides it,
// and checks the mall form. Everything it adds is deleted at the end; the
// shop is visible to visitors for a few seconds only.
//
//   npm run build && npx next start -p 3100     (Node 20: NODE_OPTIONS=--experimental-websocket)
//   npm run e2e:catalog                          (optional: BASE_URL, CHROME_PATH)
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
const CM = { email: `e2e-cat-${stamp}@example.com`, password: `E2e-cat-${stamp}-x` };
const SHOP = { name: `E2E Test ${stamp}`, slug: `e2e-test-${stamp}` };
const results = [];
const check = (name, ok, extra = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  (" + extra + ")" : ""}`);
};
// Next.js keeps the previous page in the DOM, hidden, for a quick "back";
// so every selector here asks for :visible elements only.
// Click "Saqlash", wait for the server's answer, then for the button to come
// back: React resets the form at that moment, so typing earlier would be lost.
async function save(page) {
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/admin/"), { timeout: 20000 }),
    page.click('button:visible:has-text("Saqlash")'),
  ]);
  await page.locator('button:visible:has-text("Saqlash"):enabled').waitFor({ timeout: 20000 });
}
const status = (page) => page.locator('p[role="status"]:visible').waitFor({ timeout: 15000 }).then(() => true, () => false);
// The site's pages are cached; after a save the cached page is replaced within
// seconds (Next.js renders the new one in the background). Wait up to 10 s.
async function siteUntil(site, slug, wanted) {
  const start = Date.now();
  while (Date.now() - start < 10000) {
    await site.goto(`${BASE}/uz/shops/${slug}`);
    if (wanted((await site.title()).startsWith(SHOP.name))) return `${((Date.now() - start) / 1000).toFixed(1)} s`;
    await site.waitForTimeout(500);
  }
  return null;
}

let userId = null;
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
try {
  const { data, error } = await admin.auth.admin.createUser({ ...CM, email_confirm: true });
  if (error) throw error;
  userId = data.user.id;
  const { error: staffErr } = await admin.from("staff").insert({ user_id: userId, role: "content_manager" });
  if (staffErr) throw staffErr;

  const page = await (await browser.newContext()).newPage();
  await page.goto(`${BASE}/uz/admin/login`);
  await page.fill('input[name="email"]:visible', CM.email);
  await page.fill('input[name="password"]:visible', CM.password);
  await Promise.all([page.waitForURL(`${BASE}/uz/admin`, { timeout: 15000 }), page.click('button:has-text("Kirish")')]);

  // 1. The list shows every shop, hidden ones too.
  await page.click('header a[href="/uz/admin/shops"]');
  await page.waitForURL(`${BASE}/uz/admin/shops`);
  const { count } = await admin.from("shops").select("id", { count: "exact", head: true });
  const rows = await page.locator("main li").count();
  check("shop list shows every shop", rows === count, `${rows} of ${count}`);

  // 2. A new shop: bad values come back as field errors, nothing is saved.
  await page.click('a[href="/uz/admin/shops/new"]');
  await page.waitForURL(`${BASE}/uz/admin/shops/new`);
  const takenShapes = await page.locator('select[name="place"]:visible option[disabled]').count();
  const { count: placed } = await admin.from("shops").select("id", { count: "exact", head: true }).not("map_shape_id", "is", null);
  check("shapes of other shops are marked taken", takenShapes === placed, `${takenShapes} of ${placed}`);
  await page.fill('input[name="name"]:visible', SHOP.name);
  await page.fill('input[name="phone"]:visible', "123");
  await save(page);
  await page.locator('input[name="phone"][aria-invalid="true"]:visible').waitFor({ timeout: 15000 }).catch(() => {});
  check("bad phone → error under the field", (await page.locator('input[name="phone"][aria-invalid="true"]:visible').count()) === 1);
  const { count: before } = await admin.from("shops").select("id", { count: "exact", head: true }).eq("slug", SHOP.slug);
  check("nothing saved on error", before === 0);

  // 3. Fixed and saved: lands on its edit page and shows on the site at once.
  await page.fill('input[name="phone"]:visible', "+998 90 123 45 67");
  await page.fill('input[name="slug"]:visible', SHOP.slug);
  await page.fill('input[name="location_uz"]:visible', "Kiraverishda, chapda");
  await page.locator('input[name="category"]:visible').first().check();
  await Promise.all([page.waitForURL(/\/uz\/admin\/shops\/\d+\?saved=1$/, { timeout: 15000 }), page.click('button:visible:has-text("Saqlash")')]);
  check("new shop saved → its edit page", true, page.url().replace(BASE, ""));
  check("'Saqlandi' shown", await status(page));
  const site = await (await browser.newContext()).newPage();
  // The title, not the status: `next start` answers a missing shop with the
  // not-found page and status 200 (Vercel sends 404).
  const shown = await siteUntil(site, SHOP.slug, (isShop) => isShop);
  check("site shows the new shop", Boolean(shown), shown ?? "not within 10 s");
  const { data: row } = await admin.from("shops").select("phone, shop_categories(category_id)").eq("slug", SHOP.slug).single();
  check("phone cleaned, category linked", row?.phone === "+998901234567" && row.shop_categories.length === 1);

  // 4. Hidden: gone from the site at once.
  await page.check('input[name="is_hidden"]:visible');
  await save(page);
  const { data: hiddenRow } = await admin.from("shops").select("is_hidden").eq("slug", SHOP.slug).single();
  check("hide saved", hiddenRow?.is_hidden === true && (await status(page)));
  const gone = await siteUntil(site, SHOP.slug, (isShop) => !isShop);
  check("site no longer shows the hidden shop", Boolean(gone), gone ?? "still shown after 10 s");

  // 5. Another shop's slug is refused.
  const { data: other } = await admin.from("shops").select("slug").neq("slug", SHOP.slug).limit(1).single();
  await page.fill('input[name="slug"]:visible', other.slug);
  await save(page);
  await page.locator('input[name="slug"][aria-invalid="true"]:visible').waitFor({ timeout: 15000 }).catch(() => {});
  check("taken slug → error under the field", (await page.locator('input[name="slug"][aria-invalid="true"]:visible').count()) === 1);

  // 6. Mall info: a bad value is refused; the unchanged form saves.
  await page.goto(`${BASE}/uz/admin/mall`);
  const phone = await page.inputValue('input[name="phone"]:visible');
  await page.fill('input[name="phone"]:visible', "abc");
  await save(page);
  await page.locator('input[name="phone"][aria-invalid="true"]:visible').waitFor({ timeout: 15000 }).catch(() => {});
  check("mall: bad phone → error", (await page.locator('input[name="phone"][aria-invalid="true"]:visible').count()) === 1);
  await page.fill('input[name="phone"]:visible', phone);
  await save(page);
  check("mall: saved", await status(page));
  const { data: audit } = await admin.from("audit_log").select("table_name").eq("actor_id", userId);
  const tables = new Set((audit ?? []).map((a) => a.table_name));
  check("audit log names the content manager", tables.has("shops") && tables.has("mall_info"), [...tables].join(","));
} catch (e) {
  check("script ran without errors", false, e.message.split("\n")[0]);
  const pages = browser.contexts().flatMap((c) => c.pages());
  for (const [i, p] of pages.entries()) {
    const file = join(tmpdir(), `e2e-catalog-fail-${i}.png`);
    if (await p.screenshot({ path: file, fullPage: true }).then(() => true, () => false)) console.log(`screenshot: ${file}`);
  }
} finally {
  await browser.close().catch(() => {});
  await admin.from("shops").delete().eq("slug", SHOP.slug).then(() => {}, () => {});
  if (!(await removeTestUsers(admin))) results.push({ name: "cleanup", ok: false });
  const passed = results.filter((r) => r.ok).length;
  console.log(`${passed}/${results.length} passed`);
  process.exitCode = passed === results.length ? 0 : 1;
}

