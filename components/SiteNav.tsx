"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const LINKS = [["/shops", "shops"], ["/promotions", "promotions"], ["/map", "map"]] as const;

// The menu on a computer. A phone has the same links on the home page.
export function SiteNav() {
  const t = useTranslations("Site.nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className="hidden gap-6 font-semibold group-data-dark/site:text-background lg:flex">
      {LINKS.map(([href, key]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="border-b-2 border-transparent py-1 hover:text-brand-700 group-data-dark/site:hover:border-background group-data-dark/site:hover:text-background group-data-dark/site:aria-[current=page]:border-background group-data-dark/site:aria-[current=page]:text-background aria-[current=page]:border-brand-700 aria-[current=page]:text-brand-700"
        >
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
