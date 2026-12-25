"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

// Opens the same page in the other language (F4: the visitor stays on this screen).
export function LanguageSwitch() {
  const t = useTranslations("Site");
  const otherLocale = useLocale() === "uz" ? "ru" : "uz";
  const pathname = usePathname();

  return (
    <Link
      href={pathname}
      locale={otherLocale}
      aria-label={t("switchLanguageLabel")}
      className="rounded-full border border-stone-300 px-3 py-1 text-sm font-semibold text-brand-700 hover:bg-brand-50 group-data-dark/site:border-brand-300 group-data-dark/site:text-background group-data-dark/site:hover:bg-brand-700"
    >
      {t("switchLanguage")}
    </Link>
  );
}
