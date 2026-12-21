"use server";

import { hasLocale } from "next-intl";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminCatalog, getPlaces } from "@/lib/admin/catalog-data";
import { type FieldErrors, parseMallForm, parseShopForm } from "@/lib/admin/catalog-form";
import { requireStaff } from "@/lib/auth";
import { routing } from "@/i18n/routing";
import { createUserClient } from "@/lib/supabase-server";

// Saving shops and mall info (F28, F36). Each action checks the caller
// (lib/auth.ts); the database checks the role again (RLS) and logs the change
// (audit_log trigger). updateTag("catalog") makes the visitor site show the
// change on the next visit instead of within the hour.

export type FormValues = Record<string, string | string[]>;
export type CatalogFormState = { errors?: FieldErrors; saved?: boolean; values?: FormValues } | undefined;

// React resets a form after its action runs, so the form shows these values
// again; without them a single wrong field would wipe everything typed.
function valuesOf(form: FormData): FormValues {
  const values: FormValues = {};
  for (const key of new Set(form.keys())) {
    if (key === "locale" || key === "id" || key.startsWith("$")) continue;
    const all = form.getAll(key).filter((v): v is string => typeof v === "string");
    values[key] = key === "category" ? all : (all[0] ?? "");
  }
  return values;
}

function localeOf(form: FormData): string {
  const value = form.get("locale");
  return typeof value === "string" && hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

// Postgres unique violations, turned into the form field they belong to.
function uniqueError(error: { code?: string; message?: string } | null): FieldErrors | null {
  if (error?.code !== "23505") return null;
  if (error.message?.includes("slug")) return { slug: "taken" };
  if (error.message?.includes("map_shape")) return { place: "taken" };
  return { form: "failed" };
}

export async function saveShop(_prev: CatalogFormState, form: FormData): Promise<CatalogFormState> {
  const locale = localeOf(form);
  await requireStaff(locale);

  const { floors, categories } = await getAdminCatalog();
  const parsed = parseShopForm(form, await getPlaces(floors), categories.map((c) => c.id));
  const values = valuesOf(form);
  if (!parsed.ok) return { errors: parsed.errors, values };
  const { category_ids, ...shop } = parsed.value;

  const db = await createUserClient();
  const idText = form.get("id");
  const id = typeof idText === "string" && /^\d+$/.test(idText) ? Number(idText) : null;
  const saved = id
    ? await db.from("shops").update(shop).eq("id", id).select("id").single<{ id: number }>()
    : await db.from("shops").insert(shop).select("id").single<{ id: number }>();
  if (saved.error || !saved.data) return { errors: uniqueError(saved.error) ?? { form: "failed" }, values };
  const shopId = saved.data.id;

  // Categories: remove the unticked ones, add the new ones.
  const { data: current } = await db.from("shop_categories").select("category_id").eq("shop_id", shopId);
  const before = new Set((current ?? []).map((c: { category_id: number }) => c.category_id));
  const removed = [...before].filter((c) => !category_ids.includes(c));
  const added = category_ids.filter((c) => !before.has(c));
  const unlink = removed.length
    ? await db.from("shop_categories").delete().eq("shop_id", shopId).in("category_id", removed)
    : { error: null };
  const link = added.length
    ? await db.from("shop_categories").insert(added.map((category_id) => ({ shop_id: shopId, category_id })))
    : { error: null };

  updateTag("catalog");
  if (unlink.error || link.error) return { errors: { categories: "failed" }, values };
  if (!id) redirect(`/${locale}/admin/shops/${shopId}?saved=1`);
  return { saved: true, values };
}

export async function saveMall(_prev: CatalogFormState, form: FormData): Promise<CatalogFormState> {
  const locale = localeOf(form);
  await requireStaff(locale);
  const parsed = parseMallForm(form);
  const values = valuesOf(form);
  if (!parsed.ok) return { errors: parsed.errors, values };

  const db = await createUserClient();
  const { error, count } = await db.from("mall_info").update(parsed.value, { count: "exact" }).eq("id", true);
  if (error || count !== 1) return { errors: { form: "failed" }, values };

  updateTag("catalog");
  return { saved: true, values };
}
