import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export const instant = false;

// E8: email and password (F27). The session check happens in the action.
export default async function LoginPage() {
  const t = await getTranslations("Admin");
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("login.title")}</h1>
        <LanguageSwitch />
      </div>
      <LoginForm />
    </main>
  );
}
