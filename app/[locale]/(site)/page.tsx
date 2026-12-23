import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { PromoCard } from "@/components/PromoCard";
import { ContactLink } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { formatPhone, type Locale, pick } from "@/lib/format";
import { BANNER, BUILDING, sectionPhoto } from "@/lib/photos";
import { getPromotions } from "@/lib/promotions";

// E1, the home page. Top to bottom (docs/design/home.html): search (F1) on a
// banner (F5), the 6 sections (F2), the map button, promotions (F18),
// address and contacts (F3).
export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("HomePage");
  const [{ categories, shops, floors, mall }, promotions] = await Promise.all([getCatalog(), getPromotions()]);
  const mallName = mall ? pick(locale, mall.name_uz, mall.name_ru) : "";
  const shopById = new Map(shops.map((s) => [s.id, s]));
  // Sorted by end date: the one that ends first is the big one.
  const shown = promotions.filter((p) => !p.shop_id || shopById.has(p.shop_id));
  const address = mall ? pick(locale, mall.address_uz, mall.address_ru) : null;

  return (
    <main className="flex w-full flex-1 flex-col">
      {/* Search on the banner (F1, F5): low on a phone, so the sections fit the first screen;
          the full width of the window on a computer. */}
      <section
        aria-label={mallName}
        className="relative isolate overflow-hidden bg-brand-900 text-white max-lg:mx-4 max-lg:mt-4 max-lg:rounded-2xl"
      >
        <picture>
          <source media="(min-width: 640px)" srcSet={BANNER.wide} />
          <img src={BANNER.phone} alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
        </picture>
        {/* Darkens only the side where the text is, so the photo stays bright. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-900/80 via-brand-900/60 via-65% to-transparent lg:bg-gradient-to-r lg:from-brand-900/85 lg:via-brand-900/65 lg:via-50% lg:to-transparent lg:to-85%" />
        <div className="mx-auto flex max-w-6xl flex-col justify-end gap-2 p-3 pt-14 lg:min-h-96 lg:justify-center lg:gap-5 lg:px-4">
        <div className="px-1 lg:px-0">
          <p className="text-xl font-bold lg:text-5xl">{t("bannerTitle")}</p>
          <p className="text-sm text-brand-50 lg:mt-3 lg:text-lg">
            {t("bannerText", { shops: shops.length, floors: floors.length })}
          </p>
        </div>
        {/* A plain GET form works before JavaScript loads. */}
        <form action={`/${locale}/shops`} method="get" role="search" className="flex rounded-xl bg-white p-1 lg:max-w-xl">
          <label htmlFor="q" className="sr-only">
            {t("searchLabel")}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            placeholder={t("searchPlaceholder")}
            className="min-w-0 flex-1 rounded-lg px-3 py-2.5 text-base text-foreground outline-none placeholder:text-muted focus:ring-2 focus:ring-brand-700"
          />
          <button type="submit" className="rounded-lg bg-brand-700 px-4 py-2.5 text-base font-semibold text-white hover:bg-brand-800">
            {t("searchButton")}
          </button>
        </form>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-4 lg:gap-9 lg:py-9">

      <section aria-labelledby="sections-title">
        <h2 id="sections-title" className="mb-2 text-lg font-bold lg:mb-3 lg:text-xl">
          {t("sectionsTitle")}
        </h2>
        <ul className="grid grid-cols-3 gap-2 lg:grid-cols-6 lg:gap-4">
          {categories.map((category) => {
            const photo = sectionPhoto(category.slug);
            const count = shops.filter((s) => s.category_ids.includes(category.id)).length;
            return (
              <li key={category.id}>
                <Link
                  href={`/sections/${category.slug}`}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white text-center hover:border-brand-700"
                >
                  {photo && (
                    <Image src={photo} alt="" width={420} height={280} unoptimized className="h-18 w-full object-cover sm:h-32" />
                  )}
                  <span className="px-1 pt-2 text-sm font-bold lg:text-base">
                    {pick(locale, category.name_uz, category.name_ru)}
                  </span>
                  <span className="px-1 pt-0.5 pb-2.5 text-xs text-muted lg:text-sm">{t("shopsCount", { count })}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* On a computer the map is in the menu. */}
      <Link
        href="/map"
        className="rounded-2xl border border-brand-700 bg-white px-4 py-3 text-center text-base font-semibold text-brand-700 hover:bg-brand-50 lg:hidden"
      >
        {t("mapButton")}
      </Link>

      {shown.length > 0 && (
        <section aria-labelledby="promotions-title">
          <div className="mb-2 flex items-baseline justify-between gap-3 lg:mb-3">
            <h2 id="promotions-title" className="text-lg font-bold lg:text-xl">{t("promotionsTitle")}</h2>
            <Link href="/promotions" className="py-1 text-sm font-semibold text-brand-700 underline">
              {t("promotionsLink", { count: shown.length })}
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {shown.slice(0, 5).map((promotion, i) => (
              <li key={promotion.id} className={i === 0 ? "sm:max-lg:col-span-2 lg:row-span-2" : undefined}>
                <PromoCard promotion={promotion} shop={shopById.get(promotion.shop_id ?? 0) ?? null} mallName={mallName} big={i === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {mall && (
        <section aria-labelledby="contacts-title" className="overflow-hidden rounded-2xl border border-line bg-white text-sm sm:grid sm:grid-cols-2">
          <div className="relative h-48 sm:h-64">
            <Image src={BUILDING.src} alt="" fill sizes="560px" unoptimized className="object-cover" />
            <span className="absolute top-3 left-3 rounded-lg bg-brand-900/85 px-2 py-0.5 text-xs font-semibold text-white">{t("demoPhoto")}</span>
          </div>
          <div className="self-center p-4 lg:px-8">
          <h2 id="contacts-title" className="mb-2 text-lg font-bold lg:text-xl">
            {t("contactsTitle")}
          </h2>
          {address && <p className="mb-3">{address}</p>}
          <div className="flex flex-wrap gap-2">
            {mall.phone && (
              <ContactLink
                shop="mall"
                href={`tel:${mall.phone}`}
                className="rounded-full bg-stone-100 px-3 py-2 font-medium hover:bg-stone-200"
              >
                {t("call")}: {formatPhone(mall.phone)}
              </ContactLink>
            )}
            {mall.telegram && (
              <ContactLink
                shop="mall"
                href={`https://t.me/${mall.telegram}`}
                className="rounded-full bg-stone-100 px-3 py-2 font-medium hover:bg-stone-200"
              >
                {t("telegram")}
              </ContactLink>
            )}
          </div>
          <p className="mt-3 text-xs text-muted">
            {t("photoBy")}: <a href={BUILDING.source} className="underline">{BUILDING.author}, Unsplash</a>
          </p>
          </div>
        </section>
      )}
      </div>
    </main>
  );
}
