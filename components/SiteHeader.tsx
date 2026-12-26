import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { Logo, Wordmark } from "@/components/Logo";
import { OpenBadge } from "@/components/OpenBadge";
import { SiteNav } from "@/components/SiteNav";
import { formatHours } from "@/lib/format";

// Top of every page: logo and name (home link), menu (on a computer), language switch, today's hours (F3, F4).
export async function SiteHeader() {
  const t = await getTranslations("Site");
  const { mall } = await getCatalog();
  const hours = mall ? formatHours(mall.opens_at, mall.closes_at) : null;

  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-4 pt-3 pb-2 lg:pt-4 lg:pb-3">
      <div className="flex min-w-0 items-center gap-2 big-text:flex-wrap">
        <Link href="/" className="flex items-center gap-2 big-text:max-w-full text-brand-700 group-data-dark/site:text-background lg:gap-3">
          <Logo className="size-8 shrink-0 lg:size-11" />
          <Wordmark className="h-3 w-auto shrink-0 big-text:min-w-0 big-text:shrink lg:h-4.5" />
        </Link>
        <span className="rounded-md border border-stone-300 px-1.5 text-xs font-semibold text-muted group-data-dark/site:border-brand-300 group-data-dark/site:text-brand-100">{t("demo")}</span>
      </div>
      <div className="ml-auto flex items-center gap-8 lg:order-last">
        <SiteNav />
        <LanguageSwitch />
      </div>
      {/* The home page says the hours next to its title. */}
      <p className="w-full text-sm text-muted group-data-dark/site:text-brand-100 group-data-home/site:hidden lg:w-auto">
        {hours ? t("today", { hours }) : "\u00a0"}
        {mall && <OpenBadge opensAt={mall.opens_at} closesAt={mall.closes_at} />}
      </p>
    </header>
  );
}
