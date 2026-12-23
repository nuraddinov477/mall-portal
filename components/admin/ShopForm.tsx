"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { saveShop } from "@/app/[locale]/admin/catalog-actions";
import type { AdminShop } from "@/lib/admin/catalog-data";
import type { PlaceOptions } from "@/lib/admin/catalog-form";
import { Field, FormError, Saved, SubmitButton, TextArea } from "./fields";

type Option = { id: number; name: string };

// Add or edit one shop (F28): names, place on the map and in words, hours,
// contacts, categories, hidden. The server checks everything again.
export function ShopForm({
  shop,
  saved,
  floors,
  places,
  taken,
  categories,
}: {
  shop: AdminShop | null;
  saved: boolean;
  floors: Option[];
  places: PlaceOptions;
  taken: Record<string, string>;
  categories: Option[];
}) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [state, action, pending] = useActionState(saveShop, undefined);
  const errors = state?.errors ?? {};
  const err = (key: string) => (errors[key] ? t(`fieldErrors.${errors[key]}`) : undefined);
  // After a save, show what was sent (see valuesOf in catalog-actions.ts).
  const values = state?.values;
  const v = (key: string, fallback: string | null | undefined) => (values ? String(values[key] ?? "") : (fallback ?? ""));
  const place = shop ? `${shop.floor_id}:${shop.map_shape_id ?? ""}` : `${floors[0]?.id ?? ""}:`;

  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {shop && <input type="hidden" name="id" value={shop.id} />}
      <Field label={t("shopForm.name")} name="name" defaultValue={v("name", shop?.name)} required maxLength={80} error={err("name")} />
      <Field label={t("shopForm.nameAlt")} name="name_alt" defaultValue={v("name_alt", shop?.name_alt)} maxLength={80} error={err("name_alt")} />
      <Field label={t("shopForm.slug")} name="slug" defaultValue={v("slug", shop?.slug)} maxLength={60} pattern="[a-z0-9-]+" error={err("slug")} />
      <Field label={t("shopForm.keywords")} name="keywords" defaultValue={v("keywords", shop?.keywords.join(", "))} error={err("keywords")} />
      <TextArea label={t("shopForm.descriptionUz")} name="description_uz" defaultValue={v("description_uz", shop?.description_uz)} maxLength={500} error={err("description_uz")} />
      <TextArea label={t("shopForm.descriptionRu")} name="description_ru" defaultValue={v("description_ru", shop?.description_ru)} maxLength={500} error={err("description_ru")} />

      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        {t("shopForm.place")}
        <select name="place" defaultValue={v("place", place)} className="rounded-xl border border-stone-300 bg-white px-3 py-3 text-base text-stone-900">
          {places.map(({ floorId, shapeIds }) => (
            <optgroup key={floorId} label={floors.find((f) => f.id === floorId)?.name}>
              <option value={`${floorId}:`}>{t("shopForm.noPlace")}</option>
              {shapeIds.map((shapeId) => {
                const owner = taken[`${floorId}:${shapeId}`];
                return (
                  <option key={shapeId} value={`${floorId}:${shapeId}`} disabled={Boolean(owner)}>
                    {owner ? `${shapeId} (${t("shopForm.taken", { name: owner })})` : shapeId}
                  </option>
                );
              })}
            </optgroup>
          ))}
        </select>
        {err("place") && <span className="text-sm font-normal text-red-700">{err("place")}</span>}
      </label>
      <Field label={t("shopForm.locationUz")} name="location_uz" defaultValue={v("location_uz", shop?.location_uz)} maxLength={120} error={err("location_uz")} />
      <Field label={t("shopForm.locationRu")} name="location_ru" defaultValue={v("location_ru", shop?.location_ru)} maxLength={120} error={err("location_ru")} />

      <div className="grid grid-cols-2 gap-3">
        <Field label={t("shopForm.opensAt")} name="opens_at" type="time" defaultValue={v("opens_at", shop?.opens_at?.slice(0, 5))} error={err("hours")} />
        <Field label={t("shopForm.closesAt")} name="closes_at" type="time" defaultValue={v("closes_at", shop?.closes_at?.slice(0, 5))} />
      </div>
      <p className="-mt-2 text-sm text-stone-600">{t("shopForm.hoursHint")}</p>
      <Field label={t("shopForm.phone")} name="phone" type="tel" defaultValue={v("phone", shop?.phone)} error={err("phone")} />
      <Field label={t("shopForm.telegram")} name="telegram" defaultValue={v("telegram", shop?.telegram)} error={err("telegram")} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-stone-700">{t("shopForm.categories")}</legend>
        {categories.map((c) => (
          <label key={c.id} className="flex items-center gap-2">
            <input type="checkbox" name="category" value={c.id} defaultChecked={values ? values.category?.includes(String(c.id)) : shop?.category_ids.includes(c.id)} className="size-5" />
            {c.name}
          </label>
        ))}
        {err("categories") && <span className="text-sm text-red-700">{err("categories")}</span>}
      </fieldset>
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" name="is_hidden" defaultChecked={values ? values.is_hidden === "on" : shop?.is_hidden} className="size-5" />
        {t("shopForm.hidden")}
      </label>

      <FormError message={err("form")} />
      <Saved show={state?.saved ?? (saved && !state)} message={t("saved")} />
      <SubmitButton pending={pending} label={t("save")} pendingLabel={t("saving")} />
    </form>
  );
}
