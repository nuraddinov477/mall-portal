import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { signOut } from "@/app/[locale]/admin/actions";
import { confirmSignIn } from "@/app/[locale]/admin/second-factor-actions";
import { CodeForm } from "@/components/admin/CodeForm";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Logo, Wordmark } from "@/components/Logo";
import { getAccess } from "@/lib/auth";

export const instant = false;

// The second step of signing in, only for people who connected a second factor.
export default async function LoginCodePage() {
  const locale = await getLocale();
  const access = await getAccess();
  if (!access) redirect(`/${locale}/admin/login`);
  if (!access.needsCode) redirect(`/${locale}/admin`);
  const t = await getTranslations("Admin.twoFactor");
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-10">
      <p className="flex flex-col items-center gap-3 text-brand-700">
        <Logo className="size-16" />
        <Wordmark className="h-4 w-auto" />
      </p>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("loginTitle")}</h1>
        <LanguageSwitch />
      </div>
      <p className="text-sm text-stone-600">{t("loginHint")}</p>
      <CodeForm action={confirmSignIn} submit={t("loginSubmit")} />
      <form action={signOut}>
        <input type="hidden" name="locale" value={locale} />
        <button type="submit" className="text-sm font-medium text-brand-800 underline">{t("otherAccount")}</button>
      </form>
    </main>
  );
}
