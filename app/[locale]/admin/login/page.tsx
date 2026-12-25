import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Logo, Wordmark } from "@/components/Logo";

export const instant = false;

// E8: email and password (F27). The session check happens in the action.
export default async function LoginPage() {
  const t = await getTranslations("Admin");
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-10">
      <p className="flex flex-col items-center gap-3 text-brand-700">
        <Logo className="size-16" />
        <Wordmark className="h-4 w-auto" />
      </p>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("login.title")}</h1>
        <LanguageSwitch />
      </div>
      <LoginForm />
    </main>
  );
}
