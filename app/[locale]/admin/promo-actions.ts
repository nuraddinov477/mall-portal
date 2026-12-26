"use server";

import { createHash, randomBytes } from "node:crypto";
import { hasLocale } from "next-intl";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { parseChange, parseMallPromo, parseReview } from "@/lib/admin/promotion-form";
import { requireStaff, requireSuperadmin } from "@/lib/auth";
import { routing } from "@/i18n/routing";
import { notifyShopkeeper } from "@/lib/promotion-notice";
import { tashkentToday } from "@/lib/promotions";
import { createUserClient } from "@/lib/supabase-server";

// Promotion review, changes after it, whole-mall promotions and shopkeeper invites (F20, F24, F29, F39).
// Each action checks the caller first; RLS checks the role again and the audit
// log trigger records who did it. Staff actions run as the signed-in user.

function localeOf(form: FormData): string {
  const value = form.get("locale");
  return typeof value === "string" && hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

const back = (locale: string, query: string) => redirect(`/${locale}/admin/promotions?${query}`);

export async function reviewPromotion(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const staff = await requireStaff(locale);
  const parsed = parseReview(form);
  if (!parsed.ok) return back(locale, `error=${parsed.error}`);
  const v = parsed.value;

  const db = await createUserClient();
  const review = { reviewed_by: staff.userId, reviewed_at: new Date().toISOString() };
  const change =
    v.decision === "reject"
      ? { ...review, status: "rejected", reject_reason: v.reason }
      : {
          ...review, status: "approved", reject_reason: null,
          // Empty translation fields stay as they are: the site then shows the original (F29).
          ...(v.terms_uz ? { terms_uz: v.terms_uz } : {}),
          ...(v.terms_ru ? { terms_ru: v.terms_ru } : {}),
        };
  // Only a waiting promotion can be decided: a double click or an old page changes nothing.
  const { data, error } = await db.from("promotions").update(change).eq("id", v.id).eq("status", "pending").select("id");
  if (error || !data?.length) return back(locale, "error=failed");
  updateTag("promotions");
  // F25: after the answer, so a slow or broken Telegram never holds up the decision.
  after(() => notifyShopkeeper(v.id, v.decision === "reject" ? "rejected" : "approved"));
  return back(locale, "done=1");
}

export type ChangeState = {
  error?: string;
  done?: "stop" | "restore" | "save";
  values?: Record<string, string>;
} | undefined;

// After the approval (F39): stop a promotion, bring it back, or correct its text and dates.
// Stopping only changes the status, nothing is deleted: the site drops the promotion at once,
// the row stays for bringing it back, and the audit log keeps who did it and when.
export async function changePromotion(_prev: ChangeState, form: FormData): Promise<ChangeState> {
  const staff = await requireStaff(localeOf(form));
  const values: Record<string, string> = {};
  for (const key of ["terms_uz", "terms_ru", "starts_on", "ends_on"]) {
    const value = form.get(key);
    if (typeof value === "string") values[key] = value;
  }
  const parsed = parseChange(form, tashkentToday(new Date()));
  if (!parsed.ok) return { error: parsed.error, values };
  const v = parsed.value;

  const db = await createUserClient();
  const update = db.from("promotions").update(
    v.change === "save"
      ? v.fields
      : { status: v.change === "stop" ? "cancelled" : "approved", reviewed_by: staff.userId, reviewed_at: new Date().toISOString() },
  );
  // Never a waiting or a rejected one: those are decided only in reviewPromotion.
  const from = { stop: ["approved"], restore: ["cancelled"], save: ["approved", "cancelled"] }[v.change];
  const { data, error } = await update.eq("id", v.id).in("status", from)
    // A stopped one without a review was cancelled by the shopkeeper (lib/tenant-promotions.ts): staff leave it so.
    .or("status.eq.approved,reviewed_at.not.is.null").select("id");
  if (error || !data?.length) {
    refresh(); // someone else may have changed it: show how it is now
    return { error: "stale", values };
  }
  updateTag("promotions");
  const change = v.change;
  if (change !== "save") after(() => notifyShopkeeper(v.id, change === "stop" ? "stopped" : "restored"));
  return { done: change };
}

export async function addMallPromotion(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const staff = await requireStaff(locale);
  const parsed = parseMallPromo(form, tashkentToday(new Date()));
  if (!parsed.ok) return back(locale, `error=${parsed.error}`);
  const db = await createUserClient();
  const { error } = await db.from("promotions").insert({
    ...parsed.value, shop_id: null, source_lang: "uz", status: "approved",
    reviewed_by: staff.userId, reviewed_at: new Date().toISOString(),
  });
  if (error) return back(locale, "error=failed");
  updateTag("promotions");
  return back(locale, "done=1");
}

export type InviteState = { error?: string; code?: string } | undefined;

// A one-time invite code for a shopkeeper (valid 24 hours, as decided on 2026-12-21: whoever opens
// the link first becomes the shopkeeper, so it must not stay open for long). Only its SHA-256 hash is stored.
const INVITE_HOURS = 24;
export async function createInvite(_prev: InviteState, form: FormData): Promise<InviteState> {
  await requireSuperadmin(localeOf(form));
  const shopId = Number(form.get("shop_id"));
  const rawName = form.get("display_name");
  const name = typeof rawName === "string" ? rawName.trim() : "";
  if (!Number.isInteger(shopId) || shopId <= 0 || name.length < 1 || name.length > 80) return { error: "invalid" };

  const code = randomBytes(16).toString("base64url"); // 22 characters
  const db = await createUserClient();
  const { error } = await db.from("tenants").insert({
    shop_id: shopId,
    display_name: name,
    invite_code_hash: createHash("sha256").update(code).digest("hex"),
    invite_expires_at: new Date(Date.now() + INVITE_HOURS * 3600e3).toISOString(),
  });
  if (error) return { error: "failed" };
  refresh();
  return { code };
}

// Taking access away deletes the row, and the personal data with it (N17).
export async function removeTenant(form: FormData): Promise<void> {
  await requireSuperadmin(localeOf(form));
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  const db = await createUserClient();
  await db.from("tenants").delete().eq("id", id);
  refresh();
}
