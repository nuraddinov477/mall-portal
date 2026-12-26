"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { finishSecondFactor, startSecondFactor } from "@/app/[locale]/admin/second-factor-actions";
import { CodeForm } from "./CodeForm";
import { CopyLine } from "./CopyLine";
import { FormError, SubmitButton } from "./fields";

// Connects an authenticator app: QR code, the same key as text, then the first code.
export function SecondFactorSetup() {
  const t = useTranslations("Admin.twoFactor");
  const locale = useLocale();
  const [state, action, pending] = useActionState(startSecondFactor, undefined);

  if (!state?.setup) {
    return (
      <form action={action} className="flex max-w-sm flex-col gap-4">
        <input type="hidden" name="locale" value={locale} />
        <FormError message={state?.error && t("errors.failed")} />
        <SubmitButton pending={pending} label={t("start")} pendingLabel={t("pending")} />
      </form>
    );
  }
  const { qr, secret } = state.setup;
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <p>{t("scan")}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- a data: address, nothing to optimize */}
      <img src={qr} alt={t("qrAlt")} width={264} height={264} className="self-center rounded-xl border border-stone-200 bg-white p-3" />
      <div className="text-sm text-stone-700">
        <p>{t("byHand")}</p>
        <CopyLine text={secret} shown={secret.replace(/(.{4})(?=.)/g, "$1 ")} label={t("copy")} copiedLabel={t("copied")} />
        <p>{t("secondPhone")}</p>
      </div>
      <CodeForm action={finishSecondFactor} submit={t("finish")} />
    </div>
  );
}
