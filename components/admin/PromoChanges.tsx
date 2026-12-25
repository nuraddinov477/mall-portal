"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { changePromotion } from "@/app/[locale]/admin/promo-actions";
import { Field, FormError, Saved, TextArea } from "./fields";

type Promotion = {
  id: number; status: string; source_lang: "uz" | "ru"; terms_uz: string | null; terms_ru: string | null;
  starts_on: string; ends_on: string; updated_at: string;
};

// The buttons of an approved promotion (F39): stop it, bring it back, correct its text and dates.
// Stopping does not ask "are you sure": the button to bring it back appears in the same place.
export function PromoChanges({ promo }: { promo: Promotion }) {
  const t = useTranslations("Admin.promos");
  const save = useTranslations("Admin")("save");
  const locale = useLocale();
  const [state, action, pending] = useActionState(changePromotion, undefined);
  const stopped = promo.status === "cancelled";
  const button = "rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-60";
  // React resets a form after its action, so after an error show what was typed again.
  const v = (key: "terms_uz" | "terms_ru" | "starts_on" | "ends_on") => state?.values?.[key] ?? promo[key] ?? "";
  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={promo.id} />
    </>
  );

  return (
    <div className="flex flex-wrap items-start gap-2">
      <form action={action}>
        {hidden}
        <button
          name="change"
          value={stopped ? "restore" : "stop"}
          disabled={pending}
          className={`${button} ${stopped ? "border-brand-700 text-brand-800 hover:bg-brand-50" : "border-red-300 text-red-700 hover:bg-red-50"}`}
        >
          {t(stopped ? "restore" : "stop")}
        </button>
      </form>
      {/* A new key after each change closes the form and gives it the saved values. */}
      <details key={promo.updated_at} className="open:w-full">
        <summary className={`${button} w-fit cursor-pointer list-none border-stone-300 hover:bg-stone-100 [&::-webkit-details-marker]:hidden`}>
          {t("edit")}
        </summary>
        <form action={action} className="mt-3 flex flex-col gap-3">
          {hidden}
          <TextArea label={t("termsUz")} name="terms_uz" defaultValue={v("terms_uz")} maxLength={1000} required={promo.source_lang === "uz"} />
          <TextArea label={t("termsRu")} name="terms_ru" defaultValue={v("terms_ru")} maxLength={1000} required={promo.source_lang === "ru"} />
          <Field label={t("startsOn")} name="starts_on" type="date" defaultValue={v("starts_on")} required />
          <Field label={t("endsOn")} name="ends_on" type="date" defaultValue={v("ends_on")} required />
          <button name="change" value="save" disabled={pending} className={`${button} border-brand-700 bg-brand-700 py-3 text-white hover:bg-brand-800`}>
            {save}
          </button>
        </form>
      </details>
      <div className="w-full empty:hidden">
        <FormError message={state?.error && t(`errors.${state.error}`)} />
        <Saved show={Boolean(state?.done)} message={state?.done ? t(`changed.${state.done}`) : ""} />
      </div>
    </div>
  );
}
