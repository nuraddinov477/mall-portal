// Browser check of F36: staff change the banner and a shop's photo with a real phone-size
// photo (over 5 MB); both roles, on a 360 px phone and a 1280 px computer.
// It writes, so it refuses to run against anything but a local Supabase (see stop-promotion.mjs).
//   npm run build && npx next start -p 3100   then   npm run e2e:photos
// Optional: BASE_URL, CHROME_PATH, SHOTS=<folder> for screenshots.
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright-core";
import { removeTestUsers } from "./cleanup.mjs";

const env = process.env;
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(env.NEXT_PUBLIC_SUPABASE_URL ?? "")) {
  console.error("Refused: this check writes to the database, and NEXT_PUBLIC_SUPABASE_URL is not a local one.");
  process.exit(1);
}
const BASE = env.BASE_URL ?? "http://localhost:3100";
const SHOTS = env.SHOTS;
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const text = {
  uz: { login: "Kirish", save: "Rasmni saqlash", bad: "rasm sifatida ochib bo'lmadi", failed: "Rasmni yuklab bo'lmadi", saving: "Yuklanmoqda", saved: "Rasm almashdi" },
  ru: { login: "Войти", save: "Сохранить фото", bad: "Не удалось открыть файл", failed: "Не удалось загрузить", saving: "Загрузка", saved: "Фото заменено" },
};
// The bucket as docs/DEPLOY.md asks for it.
const BUCKET = { public: true, fileSizeLimit: 5 * 1024 * 1024, allowedMimeTypes: ["image/jpeg", "image/png"] };
const { error: noBucket } = await admin.storage.getBucket("promotions");
if (noBucket) await admin.storage.createBucket("promotions", BUCKET);

const browser = await chromium.launch({ executablePath: env.CHROME_PATH, args: ["--no-sandbox"] });
const html = async (path) => (await fetch(BASE + path)).text();
const address = {
  mall: async () => (await admin.from("mall_info").select("banner_path").single()).data.banner_path,
  shop: async (id) => (await admin.from("shops").select("image_path").eq("id", id).single()).data.image_path,
};
const before = { mall: await address.mall(), shops: [] };

// 4000x3000 with noise, like a detailed phone photo.
async function phonePhoto() {
  const page = await browser.newPage();
  const base64 = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 4000; canvas.height = 3000;
    const pen = canvas.getContext("2d");
    const image = pen.createImageData(4000, 3000);
    for (let i = 0; i < image.data.length; i += 4) { const n = Math.random() * 90; image.data[i] = 150 + n; image.data[i + 1] = 40 + n; image.data[i + 2] = 40 + n; image.data[i + 3] = 255; }
    pen.putImageData(image, 0, 0);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.88));
    return new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result.split(",")[1]); r.readAsDataURL(blob); });
  });
  await page.close();
  return Buffer.from(base64, "base64");
}

async function scenario(role, width, height, locale, shop, photo) {
  const t = text[locale];
  const label = `${role}, ${width} px, ${locale}`;
  const user = { email: `e2e-photo-${role}-${width}-${Date.now()}@example.com`, password: crypto.randomUUID() };
  const { data: created, error } = await admin.auth.admin.createUser({ ...user, email_confirm: true });
  if (error) throw error;
  const { error: staffError } = await admin.from("staff").insert({ user_id: created.user.id, role });
  if (staffError) throw staffError;
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const broken = [];
  page.on("pageerror", (e) => broken.push(e.message));
  await page.route("**/api/track", (r) => r.abort());
  await page.goto(`${BASE}/${locale}/admin/login`);
  await page.fill('input[name="email"]', user.email);
  await page.fill('input[name="password"]', user.password);
  await page.click(`button:has-text("${t.login}")`);
  await page.waitForURL(new RegExp(`/${locale}/admin$`));

  for (const kind of ["banner", "shop"]) {
    const now = () => (kind === "banner" ? address.mall() : address.shop(shop.id));
    const old = await now();
    const form = page.locator(`section[aria-labelledby="photo-${kind}"]:visible`);
    const file = form.locator('input[type="file"]');
    const save = form.getByRole("button", { name: t.save });
    await page.goto(`${BASE}/${locale}/admin/${kind === "banner" ? "mall" : `shops/${shop.id}`}`);

    // Not a photo, although its name and type say so.
    await file.setInputFiles({ name: "photo.jpg", mimeType: "image/jpeg", buffer: Buffer.from("%PDF-1.7 not a photo".repeat(50)) });
    await form.getByRole("alert").waitFor();
    check(`${label}, ${kind}: a document named photo.jpg is refused`, (await form.getByRole("alert").innerText()).includes(t.bad) && !(await save.isVisible()));

    await file.setInputFiles({ name: "IMG_0001.jpg", mimeType: "image/jpeg", buffer: photo });
    await save.waitFor();
    check(`${label}, ${kind}: nothing scrolls sideways`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/photo-${kind}-${role}-${width}.png` });

    // Three ways to fail. Each must leave the old address in the database.
    const press = async (wanted) => { await save.click(); await form.getByRole("alert").filter({ hasText: wanted }).waitFor(); return (await now()) === old; };
    await page.route("**/admin/**", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
    check(`${label}, ${kind}: connection lost, old photo stays`, await press(t.failed));
    await page.unroute("**/admin/**");
    let sent; // the request with its files spoiled: the server must look inside them itself
    await page.route("**/admin/**", (r) => {
      if (r.request().method() !== "POST") return r.continue();
      const body = r.request().postDataBuffer();
      sent = { url: r.request().url(), headers: r.request().headers(), body: Buffer.from(body) };
      const spoiled = Buffer.from(body);
      for (let at = spoiled.indexOf(Buffer.from([0xff, 0xd8, 0xff])); at >= 0; at = spoiled.indexOf(Buffer.from([0xff, 0xd8, 0xff]), at + 1)) spoiled.write("GIF", at);
      return r.continue({ postData: spoiled });
    });
    check(`${label}, ${kind}: the server refuses files that are not JPEG`, await press(t.bad));
    await page.unroute("**/admin/**");
    check(`${label}, ${kind}: the request fits Vercel's 4.5 MB`, sent.body.length < 2_000_000, `${Math.round(sent.body.length / 1024)} KB instead of ${(photo.length / 1048576).toFixed(1)} MB`);
    const headers = Object.fromEntries(Object.entries(sent.headers).filter(([name]) => !["cookie", "content-length"].includes(name)));
    await fetch(sent.url, { method: "POST", headers, body: sent.body, redirect: "manual" });
    check(`${label}, ${kind}: the same request without signing in changes nothing`, (await now()) === old);
    await admin.storage.updateBucket("promotions", { ...BUCKET, fileSizeLimit: 1024 });
    check(`${label}, ${kind}: storage refuses the file, old photo stays`, await press(t.failed));
    await admin.storage.updateBucket("promotions", BUCKET);

    // The chosen photo is still there: one more press is enough.
    let posts = 0;
    await page.route("**/admin/**", async (r) => {
      if (r.request().method() === "POST") { posts++; await new Promise((done) => setTimeout(done, 400)); }
      return r.continue();
    });
    await save.dblclick();
    const waiting = await form.getByRole("button", { name: t.saving }).isDisabled();
    await form.getByRole("status").filter({ hasText: t.saved }).waitFor();
    check(`${label}, ${kind}: a double tap sends one photo, the button waits`, posts === 1 && waiting, `${posts} sent`);
    await page.unroute("**/admin/**");
    const large = await now();
    const small = large.replace("-large", "-small");
    // One request each, no waiting: "at once" means the very next visit.
    const pages = kind === "banner"
      ? [["/uz", large], ["/ru", large], ["/uz", small], ["/ru", small]]
      : ["uz", "ru"].flatMap((l) => [[`/${l}/shops/${shop.slug}`, small], [`/${l}/shops`, small], [`/${l}/sections/${shop.section}`, small]]);
    const seen = await Promise.all(pages.map(async ([path, src]) => {
      // The search page draws its list in the browser: there the address is in the page's data.
      const name = path.endsWith("/shops") ? src.match(/[0-9a-f-]{36}/)[0] : `<(img|source)[^>]*${src.split("/").pop()}`;
      return new RegExp(name).test(await html(path)) ? null : path;
    }));
    check(`${label}, ${kind}: the new photo is on the site at once`, large !== old && seen.every((s) => s === null), seen.filter(Boolean).join(" "));
    const files = await Promise.all([large, small].map((u) => fetch(u)));
    check(`${label}, ${kind}: both files open as JPEG`, files.every((f) => f.ok && f.headers.get("content-type") === "image/jpeg"));
    await page.waitForFunction((src) => document.querySelector(`section[aria-labelledby^="photo-"] img[src="${src}"]`), large);

    const site = await context.newPage();
    await site.route("**/api/track", (r) => r.abort());
    await site.goto(`${BASE}/${locale}${kind === "banner" ? "" : `/shops/${shop.slug}`}`, { waitUntil: "load" });
    const shown = await site.evaluate((name) => [...document.images].some((i) => i.currentSrc.includes(name) && i.complete && i.naturalWidth > 0), large.match(/catalog\/[0-9a-f-]{36}/)[0]);
    check(`${label}, ${kind}: a visitor's browser shows it`, shown);
    if (SHOTS) await site.screenshot({ path: `${SHOTS}/site-${kind}-${role}-${width}.png` });
    await site.close();
  }
  check(`${label}: no errors in the browser`, broken.length === 0, broken[0]);
  await context.close();
}

try {
  const { data, error } = await admin.from("shops").select("id, slug, image_path, shop_categories(categories(slug))").eq("is_hidden", false).order("id").limit(4);
  if (error) throw error;
  const shops = data.map((s) => ({ ...s, section: s.shop_categories[0].categories.slug }));
  before.shops = shops;
  const photo = await phonePhoto();
  check("the test photo is over 5 MB", photo.length > 5 * 1024 * 1024, `${(photo.length / 1048576).toFixed(1)} MB`);
  await scenario("superadmin", 1280, 800, "uz", shops[0], photo);
  await scenario("superadmin", 360, 640, "ru", shops[1], photo);
  await scenario("content_manager", 360, 640, "uz", shops[2], photo);
  await scenario("content_manager", 1280, 800, "ru", shops[3], photo);
} catch (e) {
  check("no crash", false, e.message.split("\n")[0]);
} finally {
  await browser.close();
  await admin.storage.updateBucket("promotions", BUCKET);
  await admin.from("mall_info").update({ banner_path: before.mall }).eq("id", true);
  for (const s of before.shops) await admin.from("shops").update({ image_path: s.image_path }).eq("id", s.id);
  const { data: left } = await admin.storage.from("promotions").list("catalog", { limit: 1000 });
  if (left?.length) await admin.storage.from("promotions").remove(left.map((f) => `catalog/${f.name}`));
  check("test users removed", await removeTestUsers(admin));
}
process.exit(failed ? 1 : 0);
