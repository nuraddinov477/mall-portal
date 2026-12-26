import { isCronRequest } from "@/lib/cron";
import { refreshPromotionPages } from "@/lib/promotion-pages";
import { createPublicClient } from "@/lib/supabase";

// GET /api/cron, called by Vercel once a day just after midnight in Tashkent
// (vercel.json: 19:00–19:59 UTC). It
// 1. expires the cached promotions, so ended ones leave the site (F19);
// 2. reads the database, so the free Supabase project never counts as idle;
// 3. then opens the pages that show promotions once (lib/promotion-pages.ts).
// Safe to run twice: it changes no data.
export async function GET(request: Request) {
  if (!isCronRequest(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const { count, error } = await createPublicClient()
    .from("promotions")
    .select("id", { head: true, count: "exact" });
  refreshPromotionPages(new URL(request.url).origin);

  if (error) return Response.json({ ok: false, error: "database" }, { status: 500 });
  return Response.json({ ok: true, notEndedPromotions: count });
}
