// Adds 5 approved DEMO promotions with pictures (public/demo/*.svg) so the
// promotions page is not empty. Safe to run twice: it skips if demo ones exist.
//   node --experimental-websocket --env-file=.env.local scripts/seed-demo-promotions.mjs
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const day = (n) => new Date(Date.now() + 5 * 3600e3 + n * 86400e3).toISOString().slice(0, 10);
const demo = [
  ["qadam", "promo-1", "Barcha poyabzalga 20% chegirma", "Скидка 20% на всю обувь", 14],
  ["kofe-burchak", "promo-2", "Ikkinchi kofe sovg'a: 1 ta olsangiz, 1 ta bepul", "Второй кофе в подарок: купите 1, получите 1", 10],
  ["kitob-uyi", "promo-3", "Bolalar kitoblariga 30% chegirma", "Скидка 30% на детские книги", 20],
  ["moda-line", "promo-4", "Yangi kolleksiyaga 15% chegirma", "Скидка 15% на новую коллекцию", 7],
  ["sport-pro", "promo-5", "Yugurish poyabzaliga 10% chegirma", "Скидка 10% на беговую обувь", 30],
];
const { data: existing } = await db.from("promotions").select("id").like("image_path", "/demo/%");
if (existing?.length) { console.log("Demo promotions already there:", existing.length); process.exit(0); }
const { data: shops } = await db.from("shops").select("id, slug").in("slug", demo.map((d) => d[0]));
const rows = demo.flatMap(([slug, img, uz, ru, days]) => {
  const shop = shops?.find((s) => s.slug === slug);
  return shop ? [{ shop_id: shop.id, image_path: `/demo/${img}.svg`, terms_uz: uz, terms_ru: ru, source_lang: "uz",
    starts_on: day(0), ends_on: day(days), status: "approved" }] : [];
});
const { error } = await db.from("promotions").insert(rows);
if (error) { console.error(error.message); process.exit(1); }
console.log("Added", rows.length, "demo promotions");
