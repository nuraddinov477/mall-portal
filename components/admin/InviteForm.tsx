"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { createInvite } from "@/app/[locale]/admin/promo-actions";
import { CopyLine } from "./CopyLine";
import { Field, FormError, SubmitButton } from "./fields";

// Creates a shopkeeper invite and shows the link once (the code is not stored, only its hash).
export function InviteForm({ shops, botUsername }: { shops: { id: number; name: string }[]; botUsername: string }) {
  const t = useTranslations("Admin.tenants");
  const locale = useLocale();
  const [state, action, pending] = useActionState(createInvite, undefined);
  const copy = { label: t("copy"), copiedLabel: t("copied") };

  return (
    <form action={action} className="flex max-w-sm flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        {t("shop")}
        <select name="shop_id" required className="rounded-xl border border-stone-300 bg-white px-3 py-3 text-base text-stone-900">
          {shops.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <Field label={t("name")} name="display_name" maxLength={80} required autoComplete="off" />
      <FormError message={state?.error ? t("error") : undefined} />
      {state?.code && (
        <div role="status" className="rounded-xl border border-brand-300 bg-brand-50 p-3 text-sm text-brand-900">
          <p>{t("linkReady")}</p>
          {botUsername && <CopyLine key={`link-${state.code}`} text={`https://t.me/${botUsername}?start=${state.code}`} {...copy} />}
          <p>{botUsername ? t("linkHint") : t("noBot")}</p>
          {/* With the bot's chat already open, Telegram may show no Start button, so the code never arrives. */}
          {botUsername && <p className="mt-3">{t("commandHint")}</p>}
          <CopyLine key={`command-${state.code}`} text={`/start ${state.code}`} {...copy} />
        </div>
      )}
      <SubmitButton pending={pending} label={t("create")} pendingLabel={t("pending")} />
    </form>
  );
}
