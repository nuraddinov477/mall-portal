// End-to-end check of the promotions page and the daily cron (Stage 2.4,
// F18, F19), against a running app and the Supabase project in .env.local.
// It adds test promotions with the secret key, calls /api/cron like Vercel
// does, and deletes them at the end. The app must run with the same
// CRON_SECRET as this script (from the environment or .env.local).
//
//   CRON_SECRET=... npx next start -p 3100       (Node 20: NODE_OPTIONS=--experimental-websocket)
//   CRON_SECRET=... npm run e2e:promotions        (optional: BASE_URL)
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const envFile = new URL("../../.env.local", import.meta.url);
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const env = Object.fromEntries(
  readFileSync(envFile, "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1)]),
);
const SECRET = process.env.CRON_SECRET ?? env.CRON_SECRET;
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const stamp = Date.now();
const day = (offset) => new Date(Date.now() + 5 * 3600e3 + offset * 86400e3).toISOString().slice(0, 10); // Tashkent
const results = [];
const check = (name, ok, extra = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  (" + extra + ")" : ""}`);
};
const cron = (auth) => fetch(`${BASE}/api/cron`, { headers: auth ? { authorization: auth } : {} });
const page = async (path) => (await fetch(BASE + path)).text();
// Wait up to 10 s for a page to (not) contain a text.
async function until(path, text, present) {
  const start = Date.now();
  while (Date.now() - start < 10000) {
    if ((await page(path)).includes(text) === present) return `${((Date.now() - start) / 1000).toFixed(1)} s`;
    await new Promise((ok) => setTimeout(ok, 500));
  }
  return null;
}

const ids = [];
try {
  if (!SECRET) throw new Error("CRON_SECRET is not set");
  const { data: shop } = await admin.from("shops").select("id, name").eq("is_hidden", false).limit(1).single();
  const add = async (fields) => {
    const { data, error } = await admin
      .from("promotions")
      .insert({ shop_id: shop.id, source_lang: "uz", status: "approved", ...fields })
      .select("id")
      .single();
    if (error) throw error;
    ids.push(data.id);
    return data.id;
  };
  const CURRENT = `E2E aksiya ${stamp}`;
  const FUTURE = `E2E kelasi ${stamp}`;
  const PENDING = `E2E kutmoqda ${stamp}`;
  const current = await add({ terms_uz: CURRENT, terms_ru: `E2E акция ${stamp}`, starts_on: day(0), ends_on: day(2) });
  await add({ terms_uz: FUTURE, starts_on: day(1), ends_on: day(3) });
  await add({ terms_uz: PENDING, starts_on: day(0), ends_on: day(2), status: "pending" });

  // 1. Only Vercel's cron, with the secret, may call the route.
  check("cron without the secret → 401", (await cron(null)).status === 401);
  check("cron with a wrong secret → 401", (await cron("Bearer wrong-secret-wrong-secret")).status === 401);
  const ok = await cron(`Bearer ${SECRET}`);
  check("cron with the secret → 200", ok.status === 200, JSON.stringify(await ok.json()));

  // 2. The page shows the current promotion with its shop, dates and terms.
  const shown = await until("/uz/promotions", CURRENT, true);
  check("current promotion on /uz/promotions", Boolean(shown), shown ?? "not within 10 s");
  const html = await page("/uz/promotions");
  check("shows whose it is and the dates", html.includes(shop.name) && html.includes(day(2).split("-").reverse().join(".")));
  check("Russian page shows the Russian terms", (await page("/ru/promotions")).includes(`E2E акция ${stamp}`));
  check("future and pending promotions are not shown", !html.includes(FUTURE) && !html.includes(PENDING));
  check("home page links to promotions", (await page("/uz")).includes('href="/uz/promotions"'));

  // 3. F19: once the last day is over, the next cron run removes it at once.
  await admin.from("promotions").update({ starts_on: day(-3), ends_on: day(-1) }).eq("id", current);
  await cron(`Bearer ${SECRET}`);
  await new Promise((ok) => setTimeout(ok, 1500)); // the cron opens the pages after it answers
  const gone = await until("/uz/promotions", CURRENT, false);
  check("ended promotion gone for the first visitor after the cron run", gone === "0.0 s", gone ?? "still shown after 10 s");
} catch (e) {
  check("script ran without errors", false, e.message);
} finally {
  if (ids.length) await admin.from("promotions").delete().in("id", ids);
  if (SECRET) await cron(`Bearer ${SECRET}`);
  console.log("cleanup: deleted the test promotions");
  const passed = results.filter((r) => r.ok).length;
  console.log(`${passed}/${results.length} passed`);
  process.exitCode = passed === results.length ? 0 : 1;
}
