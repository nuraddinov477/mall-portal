import { getLocale, getTranslations } from "next-intl/server";
import { requireStaff } from "@/lib/auth";

export const instant = false;

// The panel's home page. Shops, mall info and promotions come in 2.3 and 2.7.
export default async function AdminHomePage() {
  const locale = await getLocale();
  const staff = await requireStaff(locale);
  const t = await getTranslations("Admin");
  return (
    <>
      <h1 className="text-xl font-semibold">{t("home.welcome")}</h1>
      <p className="text-stone-700">
        {t("home.signedInAs", { email: staff.email, role: t(`roles.${staff.role}`) })}
      </p>
      <p className="text-sm text-stone-600">{t("home.next")}</p>
    </>
  );
}
