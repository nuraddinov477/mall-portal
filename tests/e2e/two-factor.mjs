// Browser and API check of 2FA (Stage 5.8): connecting, signing in with the code, wrong codes,
// going around the panel, taking off by a superadmin, and the emergency script.
// It writes users, so it refuses to run against anything but a local Supabase
// (npx supabase start, needs Docker). Give the app and this script the same local
// NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY.
//   npm run build && npx next start -p 3100   then   npm run e2e:2fa
// Optional: BASE_URL, CHROME_PATH, SHOTS=<folder> for screenshots. The parts run side by side.
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { chromium } from "playwright-core";
import { totp } from "./totp.mjs";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SECRET = process.env.SUPABASE_SECRET_KEY;
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL_)) {
  console.error("Refused: this check writes to the database, and NEXT_PUBLIC_SUPABASE_URL is not a local one.");
  process.exit(1);
}
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SHOTS = process.env.SHOTS;
const stamp = Date.now();
let failed = 0, total = 0;
const check = (name, ok, extra = "") => { total++; if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? `  (${extra})` : ""}`); };

// Plain requests, as someone who does not use the panel would send them.
async function api(method, path, { token, body, key = KEY, prefer } = {}) {
  const res = await fetch(URL_ + path, {
    method,
    headers: { apikey: key, authorization: `Bearer ${token ?? key}`, "content-type": "application/json", ...(prefer ? { prefer } : {}) },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json };
}
const asAdmin = (method, path, body) => api(method, path, { key: SECRET, body, prefer: "return=representation" });
const signIn = async (u) => (await api("POST", "/auth/v1/token?grant_type=password", { body: { email: u.email, password: u.password } })).json;
async function sendCode(token, factorId, code) {
  const challenge = await api("POST", `/auth/v1/factors/${factorId}/challenge`, { token });
  return api("POST", `/auth/v1/factors/${factorId}/verify`, { token, body: { challenge_id: challenge.json.id, code } });
}
const users = [];
async function makeUser(name, role) {
  const u = { email: `e2e-2fa-${name}-${stamp}@example.com`, password: crypto.randomUUID() };
  u.id = (await asAdmin("POST", "/auth/v1/admin/users", { ...u, email_confirm: true })).json.id;
  users.push(u.id);
  await asAdmin("POST", "/rest/v1/staff", { user_id: u.id, role });
  return u;
}
// Connects a second factor without the panel, for the parts that start from "already connected".
async function connect(u) {
  const { access_token } = await signIn(u);
  const { json } = await api("POST", "/auth/v1/factors", { token: access_token, body: { factor_type: "totp", friendly_name: "app" } });
  u.secret = json.totp.secret;
  u.factorId = json.id;
  await sendCode(access_token, json.id, totp(u.secret));
}
const wrongCode = (secret) => String((Number(totp(secret)) + 500000) % 1e6).padStart(6, "0");

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
let visitor = 0;
async function open(width = 360, height = 740) {
  // Every part has its own address, so the limits of one part do not touch another.
  const context = await browser.newContext({ viewport: { width, height }, extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${++visitor}` } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  return page;
}
const path = (page) => new URL(page.url()).pathname;
// The panel answers with a streamed page that then sends the browser on, so an address is only
// final once it is the expected one. True when it gets there within 8 seconds.
const lands = (page, address) => page.waitForURL(`${BASE}${address}`, { timeout: 8000 }).then(() => true, () => false);
const CODE = "/uz/admin/login/code";
async function login(page, u, lang = "uz") {
  await page.goto(`${BASE}/${lang}/admin/login`);
  await page.fill('input[name="email"]', u.email);
  await page.fill('input[name="password"]', u.password);
  await page.click('form:has(input[name="password"]) button[type="submit"]');
  await page.locator('input[name="code"], header nav').first().waitFor(); // the code page or the panel
}
async function enterCode(page, code) {
  await page.fill('input[name="code"]', code);
  await page.click('form:has(input[name="code"]) button[type="submit"]');
}
const shot = (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/2fa-${name}.png`, fullPage: true });
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const PAGES = ["", "/shops", "/shops/new", "/shops/1", "/mall", "/promotions", "/stats", "/log", "/access", "/password", "/two-factor"];

const parts = {
  // Connects in the panel, signs in with the code, takes it off.
  async panel() {
    const u = await makeUser("panel", "superadmin");
    const [page, other] = await Promise.all([open(), open()]);
    await Promise.all([login(page, u), login(other, u)]);
    check("no second factor: the password alone opens the panel", path(page) === "/uz/admin");
    await page.goto(`${BASE}/uz/admin/two-factor`);
    await page.getByRole("button", { name: "Ulashni boshlash" }).click();
    const qr = page.locator("img[alt*='QR']");
    await qr.waitFor();
    check("the QR code is a real picture", await qr.evaluate(async (img) => { await img.decode(); return img.naturalWidth > 100; }));
    const secret = (await page.locator("p.font-mono").textContent()).replace(/\s/g, "");
    check("the key for typing by hand is shown", /^[A-Z2-7]{32}$/.test(secret), `${secret.length} characters`);
    check("360 px: nothing goes sideways", (await sideways(page)) <= 0);
    await shot(page, "connect-360");
    await enterCode(page, wrongCode(secret));
    await page.getByText("Kod noto'g'ri").waitFor();
    const { json: before } = await asAdmin("GET", `/auth/v1/admin/users/${u.id}/factors`);
    check("a wrong code connects nothing", before.every((f) => f.status !== "verified"));
    await enterCode(page, totp(secret));
    await page.waitForURL(/done=on/);
    await page.getByText("Ulangan:").waitFor();
    check("the right code connects it", true);
    await other.goto(`${BASE}/uz/admin/shops`);
    check("the panel open elsewhere with the password only is closed", await lands(other, "/uz/admin/login"), path(other));

    await page.getByRole("button", { name: "Chiqish" }).click();
    await page.waitForURL(/\/admin\/login$/);
    await login(page, u);
    check("next sign-in: the code is asked after the password", await lands(page, CODE));
    await shot(page, "code-360");
    await enterCode(page, totp(secret));
    await page.waitForURL(/\/uz\/admin$/);
    await page.getByRole("heading", { name: "Xush kelibsiz" }).waitFor();
    check("the right code opens the panel", true);

    await page.goto(`${BASE}/uz/admin/two-factor`);
    await enterCode(page, wrongCode(secret));
    await page.getByText("Kod noto'g'ri").waitFor();
    check("a wrong code does not take it off", (await asAdmin("GET", `/auth/v1/admin/users/${u.id}/factors`)).json.length === 1);
    await enterCode(page, totp(secret));
    await page.waitForURL(/done=off/);
    check("the right code takes it off", (await asAdmin("GET", `/auth/v1/admin/users/${u.id}/factors`)).json.length === 0);
    await page.goto(`${BASE}/uz/admin/shops`);
    check("and the panel stays open after it", path(page) === "/uz/admin/shops");
    const { json: log } = await asAdmin("GET", `/rest/v1/audit_log?table_name=eq.staff_2fa&row_key=eq.${u.id}&select=action,actor_id&order=id`);
    check("the log has both changes", log.map((e) => e.action).join() === "insert,delete" && log.every((e) => e.actor_id === u.id));
  },

  // Knows the password of a superadmin, does not have the phone.
  async thief() {
    const u = await makeUser("thief", "superadmin");
    await connect(u);
    const page = await open();
    await login(page, u);
    const reached = [];
    for (const p of PAGES) {
      await page.goto(`${BASE}/uz/admin${p}`);
      if (!(await lands(page, CODE))) reached.push(p || "/");
    }
    check(`none of the ${PAGES.length} panel pages opens without the code`, reached.length === 0, reached.join(" "));

    // The raw answers too: a redirect that carries the page with it would still leak.
    const cookies = await page.context().cookies();
    const header = (list) => list.map((c) => `${c.name}=${c.value}`).join("; ");
    const leaks = [];
    await Promise.all(PAGES.map(async (p) => {
      for (const extra of [{}, { rsc: "1" }]) {
        const res = await fetch(`${BASE}/uz/admin${p}`, { headers: { cookie: header(cookies), ...extra } });
        const text = await res.text();
        // The texts of the panel's buttons are in every answer, also on the login page; its data must not be.
        const data = [u.email, "Qadam", "qadam", "audit", u.id, "daily_stats"].filter((word) => text.includes(word));
        if (data.length || !text.includes("/admin/login/code")) leaks.push(`${p || "/"}:${data}`);
      }
    }));
    check("their raw answers carry no panel data", leaks.length === 0, leaks.join(" "));

    // The cookie holds a copy of the user with the list of factors; the thief empties it.
    const auth = cookies.filter((c) => /auth-token/.test(c.name)).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
    const session = JSON.parse(Buffer.from(auth.map((c) => c.value).join("").replace(/^base64-/, ""), "base64url").toString());
    if (session.user) session.user.factors = [];
    const forged = `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;
    const chunks = forged.match(/.{1,3000}/g);
    const name = auth[0].name.replace(/\.\d+$/, "");
    const cookie = chunks.length === 1 ? `${name}=${forged}` : chunks.map((c, i) => `${name}.${i}=${c}`).join("; ");
    const res = await fetch(`${BASE}/uz/admin/access`, { headers: { cookie } });
    check("a cookie edited to say 'no second factor' does not help", res.url.endsWith("/login/code") || (await res.text()).includes("/admin/login/code"), res.url);

    // A page opened with the code, sent with a session without it: the Server Action itself refuses.
    const owner = await open(1280, 800);
    await login(owner, u);
    await enterCode(owner, totp(u.secret));
    await owner.waitForURL(/\/uz\/admin$/);
    // Supabase ends the sessions without the code as soon as the owner uses it: sign in again after that.
    await page.goto(`${BASE}/uz/admin/shops`);
    check("the owner's code ends the thief's open session", await lands(page, "/uz/admin/login"));
    await login(page, u);
    const { access_token: weak } = await signIn(u);
    await owner.goto(`${BASE}/uz/admin/mall`);
    const mall = async () => (await asAdmin("GET", "/rest/v1/mall_info?select=address_uz")).json[0].address_uz;
    const before = await mall();
    await owner.fill('input[name="address_uz"], textarea[name="address_uz"]', "O'g'ri yozdi");
    await owner.context().clearCookies();
    await owner.context().addCookies(await page.context().cookies());
    await owner.click('form:has([name="address_uz"]) button[type="submit"]');
    await owner.waitForURL(/\/login\/code$/);
    check("a form of the panel sent without the code saves nothing", (await mall()) === before);

    // Straight to the database and to Supabase Auth, without the panel.
    const read = {};
    for (const t of ["tenants", "audit_log", "daily_stats", "promotions?status=eq.pending", "shops?is_hidden=eq.true"]) {
      const { json } = await api("GET", `/rest/v1/${t}`, { token: weak });
      if (!Array.isArray(json) || json.length) read[t] = json?.length ?? "?";
    }
    check("database API: nothing private is readable", Object.keys(read).length === 0, JSON.stringify(read));
    const write = await api("PATCH", "/rest/v1/shops?id=eq.1", { token: weak, body: { name: "O'g'ri" }, prefer: "return=representation" });
    const grant = await api("PATCH", `/rest/v1/staff?user_id=neq.${u.id}`, { token: weak, body: { is_active: false }, prefer: "return=representation" });
    const add = await api("POST", "/rest/v1/tenants", { token: weak, body: { shop_id: 1, display_name: "x" } });
    check("database API: nothing can be changed", write.json?.length === 0 && grant.json?.length === 0 && add.status === 403, `${write.status} ${grant.status} ${add.status}`);
    const tries = await Promise.all([
      api("PUT", "/auth/v1/user", { token: weak, body: { password: "O'g'ri-parol-123" } }),
      api("POST", "/auth/v1/factors", { token: weak, body: { factor_type: "totp", friendly_name: "thief" } }),
      api("DELETE", `/auth/v1/factors/${u.factorId}`, { token: weak }),
    ]);
    check("Supabase Auth: no new password, no new factor, no taking it off", tries.every((r) => r.status >= 400 && r.json?.error_code === "insufficient_aal"), tries.map((r) => r.status).join(" "));
    const strong = (await sendCode(weak, u.factorId, totp(u.secret))).json.access_token;
    const { json: log } = await api("GET", "/rest/v1/audit_log?limit=1", { token: strong });
    check("the same person with the code reads the log", log?.length === 1);
  },

  async wrongCodes() {
    const u = await makeUser("guess", "content_manager");
    await connect(u);
    const page = await open();
    await login(page, u);
    const message = page.locator('form:has(input[name="code"]) [role="alert"]');
    const send = async (code) => {
      const answer = page.waitForResponse((r) => r.request().method() === "POST");
      await enterCode(page, code);
      await answer;
      await page.locator('form:has(input[name="code"]) button[type="submit"]:not([disabled])').waitFor();
    };
    let tries = 0;
    for (; tries < 15; tries++) {
      await send(wrongCode(u.secret));
      if ((await message.textContent()).includes("Juda ko'p")) break;
    }
    check("after 10 wrong codes the next one is not even tried", tries === 10, `stopped after ${tries}`);
    await send(totp(u.secret));
    check("then even the right code waits", await lands(page, CODE));
    const elsewhere = await open();
    await login(elsewhere, u);
    await enterCode(elsewhere, totp(u.secret));
    await elsewhere.waitForURL(/\/uz\/admin$/);
    check("the owner still gets in from another address", true);
  },

  async lostPhone() {
    const [boss, u, manager] = await Promise.all([makeUser("boss", "superadmin"), makeUser("lost", "content_manager"), makeUser("manager", "content_manager")]);
    await connect(u);
    const page = await open(1280, 800);
    await login(page, boss, "ru");
    await page.goto(`${BASE}/ru/admin/access`);
    const row = (email) => page.locator("li", { hasText: email });
    check("the list says who has a second factor", (await row(u.email).textContent()).includes("двухэтапный вход включён") && !(await row(manager.email).textContent()).includes("двухэтапный"));
    check("no such button on your own row", (await row(boss.email).locator("details").count()) === 0);
    await row(u.email).locator("summary").click();
    await shot(page, "access-ru-1280");

    // A content manager sends the same form.
    const form = page.locator(`details:has(input[value="${u.id}"]) form`);
    const bossCookies = await page.context().cookies();
    const weak = await open();
    await login(weak, manager);
    const managerCookies = await weak.context().cookies();
    await page.context().clearCookies();
    await page.context().addCookies(managerCookies);
    await form.locator("button").click();
    await page.waitForURL(/\/ru\/admin$/);
    check("a content manager cannot take it off", (await asAdmin("GET", `/auth/v1/admin/users/${u.id}/factors`)).json.length === 1);

    await page.context().clearCookies();
    await page.context().addCookies(bossCookies);
    await page.goto(`${BASE}/ru/admin/access`);
    await row(u.email).locator("summary").click();
    await form.locator("button").click();
    await page.waitForURL(/reset=done/);
    check("a superadmin takes it off", (await asAdmin("GET", `/auth/v1/admin/users/${u.id}/factors`)).json.length === 0);
    const { json: log } = await asAdmin("GET", `/rest/v1/audit_log?table_name=eq.staff_2fa&row_key=eq.${u.id}&select=actor_id,action`);
    check("the log has one record with the superadmin's name", log.length === 1 && log[0].actor_id === boss.id);
    await page.goto(`${BASE}/ru/admin/log`);
    check("the log page says it in words", await page.getByText(`Двухэтапный вход отключён: ${u.email}`).isVisible());
    const back = await open();
    await login(back, u);
    check("the person signs in with the password again", path(back) === "/uz/admin");
  },

  async emergencyScript() {
    const u = await makeUser("script", "superadmin");
    await connect(u);
    const run = (...args) => promisify(execFile)(process.execPath, [fileURLToPath(new URL("../../scripts/reset-2fa.mjs", import.meta.url)), u.email, ...args]);
    const page = await open();
    await login(page, u);
    check("script: before it the account is locked", await lands(page, CODE));
    const factors = async () => (await asAdmin("GET", `/auth/v1/admin/users/${u.id}/factors`)).json.length;
    await run();
    check("script without --confirm changes nothing", (await factors()) === 1);
    const { stdout } = await run("--confirm");
    check("script with --confirm takes it off", (await factors()) === 0 && stdout.includes("Written to the change log"));
    const { json: log } = await asAdmin("GET", `/rest/v1/audit_log?table_name=eq.staff_2fa&row_key=eq.${u.id}&select=actor_id`);
    check("script: the log says 'system'", log.length === 1 && log[0].actor_id === null);
    await login(page, u);
    check("script: the locked account opens with the password", path(page) === "/uz/admin");
    await page.goto(`${BASE}/uz/admin/access`);
    check("and it has its rights again", path(page) === "/uz/admin/access");
  },
};

const only = process.argv.slice(2);
try {
  await Promise.all(Object.entries(parts).filter(([n]) => !only.length || only.includes(n)).map(async ([name, part]) => {
    try { await part(); } catch (e) { check(`${name}: ran to the end`, false, String(e?.message ?? e).split("\n").slice(0, 4).join(" | ")); }
  }));
} finally {
  await browser.close();
  for (const id of users) await asAdmin("DELETE", `/auth/v1/admin/users/${id}`);
}
console.log(`${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
