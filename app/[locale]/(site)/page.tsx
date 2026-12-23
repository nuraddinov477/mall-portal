import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { ContactLink } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { formatPhone, type Locale, pick } from "@/lib/format";
import { BANNER, sectionPhoto } from "@/lib/photos";
import { getPromotions } from "@/lib/promotions";

// E1, the home page. Top to bottom (docs/design/home.html): search (F1) on a
// low banner (F5), the 6 sections (F2), the map button, promotions (F18),
// address and contacts (F3).
export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("HomePage");
  const [{ categories, shops, floors, mall }, promotions] = await Promise.all([getCatalog(), getPromotions()]);
  const mallName = mall ? pick(locale, mall.name_uz, mall.name_ru) : "";
  const address = mall ? pick(locale, mall.address_uz, mall.address_ru) : null;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-4">
      {/* Search on the banner (F1, F5): low on purpose, so all 6 sections fit the first screen. */}
      <section
        aria-label={mallName}
        className="relative isolate flex flex-col justify-end gap-2 overflow-hidden rounded-2xl bg-brand-900 p-3 pt-5 text-white lg:min-h-60 lg:gap-4 lg:rounded-3xl lg:p-8"
      >
        <picture>
          <source media="(min-width: 640px)" srcSet={BANNER.wide} />
          <img src={BANNER.phone} alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
        </picture>
        {/* Darkens the photo, so the white text stays readable on its bright parts. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-900/85 to-brand-900/55" />
        <div className="px-1">
          <p className="text-lg font-bold lg:text-3xl">{t("bannerTitle")}</p>
          <p className="text-sm text-brand-50 lg:text-base">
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
      </section>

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

      <div className="grid gap-3 lg:grid-cols-2">
      <Link
        href="/map"
        className="rounded-2xl border border-brand-700 bg-white px-4 py-3 text-center text-base font-semibold text-brand-700 hover:bg-brand-50"
      >
        {t("mapButton")}
      </Link>

      {promotions.length > 0 && (
        <Link
          href="/promotions"
          className="rounded-2xl border border-promo bg-promo-soft px-4 py-3 text-center text-base font-semibold hover:bg-promo/30"
        >
          {t("promotionsLink", { count: promotions.length })}
        </Link>
      )}
      </div>

      {mall && (
        <section aria-labelledby="contacts-title" className="rounded-2xl border border-line bg-white p-4 text-sm">
          <h2 id="contacts-title" className="mb-2 font-medium text-stone-500">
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
        </section>
      )}
    </main>
  );
}
