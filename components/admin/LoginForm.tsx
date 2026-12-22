"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { signIn } from "@/app/[locale]/admin/actions";
import { Field, FormError, SubmitButton } from "./fields";

export function LoginForm() {
  const t = useTranslations("Admin.login");
  const locale = useLocale();
  const [state, action, pending] = useActionState(signIn, undefined);

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("email")} name="email" type="email" autoComplete="username" required />
      <Field label={t("password")} name="password" type="password" autoComplete="current-password" required />
      <FormError message={state?.error === "tooMany" ? t("tooMany") : state?.error ? t("invalid") : undefined} />
      <SubmitButton pending={pending} label={t("submit")} pendingLabel={t("pending")} />
    </form>
  );
}
