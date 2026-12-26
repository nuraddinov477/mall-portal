"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import type { CodeState } from "@/app/[locale]/admin/second-factor-actions";
import { Field, FormError, SubmitButton } from "./fields";

// The 6-digit code from the phone. The same form at sign-in, when connecting and when taking off.
export function CodeForm({ action, submit }: {
  action: (prev: CodeState, form: FormData) => Promise<CodeState>;
  submit: string;
}) {
  const t = useTranslations("Admin.twoFactor");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("code")} name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} required />
      <FormError message={state?.error && t(`errors.${state.error}`)} />
      <SubmitButton pending={pending} label={submit} pendingLabel={t("pending")} />
    </form>
  );
}
