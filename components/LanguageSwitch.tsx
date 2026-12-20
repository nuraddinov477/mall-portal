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
      className="rounded-full border border-zinc-300 px-3 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
    >
      {t("switchLanguage")}
    </Link>
  );
}
