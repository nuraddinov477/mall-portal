import type { SupabaseClient } from "@supabase/supabase-js";

// The shopkeeper's own promotions in the bot (F35). The bot works with the secret key, which skips
// the database's role rules, so every query here names the shopkeeper itself (tenant_id): that is
// what keeps one shopkeeper away from the promotions of another.
export type OwnPromotion = { id: number; terms: string; endsOn: string; status: "pending" | "approved" };

type Row = { id: number; terms_uz: string | null; terms_ru: string | null; source_lang: "uz" | "ru"; ends_on: string; status: OwnPromotion["status"] };

const LISTED = 20;

// What can still be cancelled: waiting ones, and approved ones that have not ended.
export async function ownPromotions(db: SupabaseClient, tenantId: number, today: string): Promise<OwnPromotion[]> {
  const { data, error } = await db.from("promotions")
    .select("id, terms_uz, terms_ru, source_lang, ends_on, status")
    .eq("tenant_id", tenantId)
    .or(`status.eq.pending,and(status.eq.approved,ends_on.gte.${today})`)
    .order("id", { ascending: false }).limit(LISTED).returns<Row[]>();
  if (error) throw new Error("promotions read failed");
  return data.map((p) => ({
    id: p.id, endsOn: p.ends_on, status: p.status,
    terms: (p.source_lang === "ru" ? p.terms_ru ?? p.terms_uz : p.terms_uz ?? p.terms_ru) ?? "",
  }));
}

// Cancels it, if it is this shopkeeper's and still open. The review is emptied: that marks a
// promotion taken back by the shopkeeper, and staff cannot bring it back (changePromotion).
// Who approved it before stays in the audit log.
export async function cancelOwnPromotion(db: SupabaseClient, tenantId: number, id: number): Promise<boolean> {
  const { data, error } = await db.from("promotions")
    .update({ status: "cancelled", reviewed_by: null, reviewed_at: null })
    .eq("id", id).eq("tenant_id", tenantId).in("status", ["pending", "approved"]).select("id");
  if (error) throw new Error("promotions update failed");
  return data.length > 0;
}
