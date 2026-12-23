"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { addStaff } from "@/app/[locale]/admin/actions";
import { ROLES } from "@/lib/admin/validation";
import { Field, FormError, SubmitButton } from "./fields";

const ERRORS = ["invalidEmail", "invalidRole", "emailTaken", "failed"] as const;

// Adds a staff member with a temporary password, shown once (F27).
export function AddStaffForm() {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [state, action, pending] = useActionState(addStaff, undefined);
  const error = ERRORS.find((e) => e === state?.error);

  return (
    <form action={action} className="flex max-w-sm flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("access.email")} name="email" type="email" autoComplete="off" required />
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        {t("access.role")}
        <select
          name="role"
          defaultValue="content_manager"
          className="rounded-xl border border-stone-300 bg-white px-3 py-3 text-base text-stone-900"
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`roles.${role}`)}
            </option>
          ))}
        </select>
      </label>
      <FormError message={error ? t(`access.errors.${error}`) : state?.error ? t("access.errors.failed") : undefined} />
      {state?.created && (
        <div role="status" className="rounded-xl border border-brand-300 bg-brand-50 p-3 text-sm text-brand-900">
          <p>{t("access.created", { email: state.created.email })}</p>
          <p className="my-2 font-mono text-lg tracking-wide select-all">{state.created.password}</p>
          <p>{t("access.createdHint")}</p>
        </div>
      )}
      <SubmitButton pending={pending} label={t("access.submit")} pendingLabel={t("access.pending")} />
    </form>
  );
}
