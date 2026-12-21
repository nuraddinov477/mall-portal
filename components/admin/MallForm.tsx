"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { saveMall } from "@/app/[locale]/admin/catalog-actions";
import type { Mall } from "@/lib/catalog";
import { Field, FormError, Saved, SubmitButton } from "./fields";

// Mall name, address, contacts and hours (F36).
export function MallForm({ mall }: { mall: Mall | null }) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [state, action, pending] = useActionState(saveMall, undefined);
  const errors = state?.errors ?? {};
  const err = (key: string) => (errors[key] ? t(`fieldErrors.${errors[key]}`) : undefined);
  // After a save, show what was sent (see valuesOf in catalog-actions.ts).
  const v = (key: string, fallback: string | null | undefined) =>
    state?.values ? String(state.values[key] ?? "") : (fallback ?? "");

  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("mall.nameUz")} name="name_uz" defaultValue={v("name_uz", mall?.name_uz)} required maxLength={80} error={err("name_uz")} />
      <Field label={t("mall.nameRu")} name="name_ru" defaultValue={v("name_ru", mall?.name_ru)} maxLength={80} error={err("name_ru")} />
      <Field label={t("mall.addressUz")} name="address_uz" defaultValue={v("address_uz", mall?.address_uz)} maxLength={200} error={err("address_uz")} />
      <Field label={t("mall.addressRu")} name="address_ru" defaultValue={v("address_ru", mall?.address_ru)} maxLength={200} error={err("address_ru")} />
      <div className="grid grid-cols-2 gap-3">
        <Field label={t("shopForm.opensAt")} name="opens_at" type="time" defaultValue={v("opens_at", mall?.opens_at?.slice(0, 5))} error={err("hours")} />
        <Field label={t("shopForm.closesAt")} name="closes_at" type="time" defaultValue={v("closes_at", mall?.closes_at?.slice(0, 5))} />
      </div>
      <Field label={t("shopForm.phone")} name="phone" type="tel" defaultValue={v("phone", mall?.phone)} error={err("phone")} />
      <Field label={t("shopForm.telegram")} name="telegram" defaultValue={v("telegram", mall?.telegram)} error={err("telegram")} />
      <FormError message={err("form")} />
      <Saved show={Boolean(state?.saved)} message={t("saved")} />
      <SubmitButton pending={pending} label={t("save")} pendingLabel={t("saving")} />
    </form>
  );
}
