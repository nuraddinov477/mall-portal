import { getLocale, getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { OpenBadge } from "@/components/OpenBadge";
import { formatHours, type Locale, pick } from "@/lib/format";

// Top of every page: mall name (home link), language switch, today's hours (F3, F4).
export async function SiteHeader() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Site");
  const { mall } = await getCatalog();
  const name = mall ? pick(locale, mall.name_uz, mall.name_ru) : t("home");
  const hours = mall ? formatHours(mall.opens_at, mall.closes_at) : null;

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pt-3">
        <Link href="/" className="truncate text-base font-semibold tracking-tight">
          {name}
        </Link>
        <LanguageSwitch />
      </div>
      <p className="mx-auto w-full max-w-3xl px-4 pt-1 pb-2 text-sm text-zinc-600">
        {hours ? t("today", { hours }) : "\u00a0"}
        {mall && <OpenBadge opensAt={mall.opens_at} closesAt={mall.closes_at} />}
      </p>
    </header>
  );
}
