"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { changePassword } from "@/app/[locale]/admin/actions";
import { PASSWORD_MIN_LENGTH } from "@/lib/admin/validation";
import { Field, FormError, SubmitButton } from "./fields";

const ERRORS = ["tooShort", "tooLong", "mismatch", "samePassword", "failed"] as const;

export function PasswordForm() {
  const t = useTranslations("Admin.password");
  const locale = useLocale();
  const [state, action, pending] = useActionState(changePassword, undefined);
  const error = ERRORS.find((e) => e === state?.error);

  return (
    <form action={action} className="flex max-w-sm flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("new")} name="password" type="password" autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} required />
      <Field label={t("repeat")} name="repeat" type="password" autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} required />
      <FormError message={error ? t(`errors.${error}`) : state?.error ? t("errors.failed") : undefined} />
      <SubmitButton pending={pending} label={t("submit")} pendingLabel={t("pending")} />
    </form>
  );
}
