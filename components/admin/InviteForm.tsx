"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { createInvite } from "@/app/[locale]/admin/promo-actions";
import { Field, FormError, SubmitButton } from "./fields";

// Creates a shopkeeper invite and shows the link once (the code is not stored, only its hash).
export function InviteForm({ shops, botUsername }: { shops: { id: number; name: string }[]; botUsername: string }) {
  const t = useTranslations("Admin.tenants");
  const locale = useLocale();
  const [state, action, pending] = useActionState(createInvite, undefined);
  const link = state?.code ? (botUsername ? `https://t.me/${botUsername}?start=${state.code}` : `/start ${state.code}`) : null;

  return (
    <form action={action} className="flex max-w-sm flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
        {t("shop")}
        <select name="shop_id" required className="rounded-xl border border-zinc-300 bg-white px-3 py-3 text-base text-zinc-900">
          {shops.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <Field label={t("name")} name="display_name" maxLength={80} required autoComplete="off" />
      <FormError message={state?.error ? t("error") : undefined} />
      {link && (
        <div role="status" className="rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm text-teal-900">
          <p>{t("linkReady")}</p>
          <p className="my-2 font-mono break-all select-all">{link}</p>
          <p>{botUsername ? t("linkHint") : t("noBot")}</p>
        </div>
      )}
      <SubmitButton pending={pending} label={t("create")} pendingLabel={t("pending")} />
    </form>
  );
}
