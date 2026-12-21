import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { isCronRequest } from "@/lib/cron";
import { createPublicClient } from "@/lib/supabase";

// GET /api/cron, called by Vercel once a day just after midnight in Tashkent
// (vercel.json: 19:00–19:59 UTC). It
// 1. expires the cached promotions, so ended ones leave the site (F19);
// 2. reads the database, so the free Supabase project never counts as idle;
// 3. then opens the pages that show promotions once: Next.js answers the first
//    request after an expiry with the old page and renders the new one in the
//    background, so that first old answer goes to the cron, not to a visitor.
//    In after(): the expiry takes effect only once this response is sent.
// Safe to run twice: it changes no data.
const PAGES_WITH_PROMOTIONS = ["/uz", "/ru", "/uz/promotions", "/ru/promotions"];
export async function GET(request: Request) {
  if (!isCronRequest(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const { count, error } = await createPublicClient()
    .from("promotions")
    .select("id", { head: true, count: "exact" });
  revalidateTag("promotions", { expire: 0 });
  const origin = new URL(request.url).origin;
  after(() => Promise.all(PAGES_WITH_PROMOTIONS.map((path) => fetch(origin + path, { cache: "no-store" }).catch(() => null))));

  if (error) return Response.json({ ok: false, error: "database" }, { status: 500 });
  return Response.json({ ok: true, notEndedPromotions: count });
}
