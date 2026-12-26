import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase";

export type Promotion = {
  id: number;
  shop_id: number | null; // null: the whole mall's promotion (F20)
  image_path: string | null;
  terms_uz: string | null;
  terms_ru: string | null;
  starts_on: string; // "2026-12-21"
  ends_on: string;
};

// "Barcha poyabzalga 20% chegirma" -> "−20%", for the yellow badge. Null when the terms
// name no percent, or several different ones: a wrong number is worse than none.
export function discountBadge(terms: string | null): string | null {
  const found = new Set([...(terms ?? "").matchAll(/(?<![\d.,])(\d{1,2}|100)\s?%/g)].map((m) => Number(m[1])));
  const [percent] = found;
  return found.size === 1 && percent > 0 ? `−${percent}%` : null;
}

// The large mark of a promotion in a list: "−20%" or "1+1". Null when the terms name neither;
// a gift stands there then (components/Gift.tsx).
export function promotionMark(terms: string | null): string | null {
  return discountBadge(terms) ?? terms?.match(/(?<!\d)\d\s?\+\s?\d(?!\d)/)?.[0].replace(/\s/g, "") ?? null;
}

// Today's date in Tashkent (UTC+5, no daylight saving), as Postgres writes it.
export function tashkentToday(now: Date): string {
  return new Date(now.getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// The promotions visitors see (F18, F19): approved, started, not ended, not
// of a hidden shop. The database policy already drops ended and unapproved
// ones; started-only is checked here. Cached like the catalog; the daily cron
// (app/api/cron) expires the "promotions" tag just after midnight, so an ended
// promotion disappears on the next day's first visit.
export async function getPromotions(): Promise<Promotion[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("promotions");
  const { data, error } = await createPublicClient()
    .from("promotions")
    .select("id, shop_id, image_path, terms_uz, terms_ru, starts_on, ends_on")
    .lte("starts_on", tashkentToday(new Date()))
    .order("ends_on")
    .order("id")
    .returns<Promotion[]>();
  if (error) throw new Error(`Could not read promotions: ${error.message}`);
  return data;
}
