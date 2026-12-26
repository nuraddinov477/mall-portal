import { getLocale, getTranslations } from "next-intl/server";
import { signOut } from "@/app/[locale]/admin/actions";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Logo } from "@/components/Logo";
import { Link } from "@/i18n/navigation";
import { getStaff } from "@/lib/auth";

// Top bar of the panel: who is signed in, the pages their role may open, and
// sign out. Hiding a link is only convenience; each page checks access (N13).
export async function AdminHeader() {
  const staff = await getStaff();
  if (!staff) return null;
  const locale = await getLocale();
  const t = await getTranslations("Admin");
  const link = "rounded-lg px-2 py-1 text-sm font-medium text-stone-700 hover:bg-stone-100";

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Logo className="size-7 shrink-0 text-brand-700" />
          <span className="font-semibold">{t("brand")}</span>
          <span className="truncate text-sm text-stone-500">{t(`roles.${staff.role}`)}</span>
        </div>
        <LanguageSwitch />
      </div>
      <nav className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-1 px-3 pb-2">
        <Link href="/admin" className={link}>
          {t("nav.home")}
        </Link>
        <Link href="/admin/shops" className={link}>
          {t("nav.shops")}
        </Link>
        <Link href="/admin/mall" className={link}>
          {t("nav.mall")}
        </Link>
        <Link href="/admin/promotions" className={link}>
          {t("nav.promotions")}
        </Link>
        <Link href="/admin/stats" className={link}>
          {t("nav.stats")}
        </Link>
        <Link href="/admin/log" className={link}>
          {t("nav.log")}
        </Link>
        {staff.role === "superadmin" && (
          <Link href="/admin/access" className={link}>
            {t("nav.access")}
          </Link>
        )}
        <Link href="/admin/password" className={link}>
          {t("nav.password")}
        </Link>
        <Link href="/admin/two-factor" className={link}>
          {t("nav.twoFactor")}
        </Link>
        <Link href="/" className={link}>
          {t("nav.site")}
        </Link>
        <form action={signOut} className="ml-auto">
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" className={link}>
            {t("nav.signOut")}
          </button>
        </form>
      </nav>
    </header>
  );
}
