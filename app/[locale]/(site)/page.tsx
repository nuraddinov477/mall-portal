import { getLocale, getTranslations } from "next-intl/server";
import { ContactLink } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { formatPhone, type Locale, pick } from "@/lib/format";
import { getPromotions } from "@/lib/promotions";

// E1, the home page. Top to bottom (brainstorm/02dizayn.md): search (F1),
// small banner (F5), the 6 sections (F2), the map button, promotions (F18),
// address and contacts (F3).
export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("HomePage");
  const [{ categories, shops, floors, mall }, promotions] = await Promise.all([getCatalog(), getPromotions()]);
  const mallName = mall ? pick(locale, mall.name_uz, mall.name_ru) : "";
  const address = mall ? pick(locale, mall.address_uz, mall.address_ru) : null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-4">
      {/* A plain GET form works before JavaScript loads. */}
      <form action={`/${locale}/shops`} method="get" role="search" className="flex gap-2">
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
          className="min-w-0 flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20"
        />
        <button
          type="submit"
          className="rounded-xl bg-teal-700 px-4 py-3 text-base font-medium text-white hover:bg-teal-800"
        >
          {t("searchButton")}
        </button>
      </form>

      {/* Small banner (F5): short on purpose, so the sections stay on the first screen. */}
      <section
        aria-label={mallName}
        className="rounded-2xl bg-gradient-to-br from-teal-800 to-teal-600 px-5 py-4 text-white"
      >
        <p className="text-lg font-semibold">{t("bannerTitle")}</p>
        <p className="text-sm text-teal-50">
          {t("bannerText", { shops: shops.length, floors: floors.length })}
        </p>
      </section>

      <section aria-labelledby="sections-title">
        <h2 id="sections-title" className="mb-2 text-sm font-medium text-zinc-500">
          {t("sectionsTitle")}
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map((category) => {
            const count = shops.filter((s) => s.category_ids.includes(category.id)).length;
            return (
              <li key={category.id}>
                <Link
                  href={`/sections/${category.slug}`}
                  className="flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-4 shadow-sm hover:border-teal-700"
                >
                  <span className="text-lg font-semibold">
                    {pick(locale, category.name_uz, category.name_ru)}
                  </span>
                  <span className="mt-1 text-sm text-zinc-500">{t("shopsCount", { count })}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Link
        href="/map"
        className="rounded-2xl border border-teal-700 bg-white px-4 py-3 text-center text-base font-medium text-teal-800 hover:bg-teal-50"
      >
        {t("mapButton")}
      </Link>

      {promotions.length > 0 && (
        <Link
          href="/promotions"
          className="rounded-2xl border border-amber-500 bg-amber-50 px-4 py-3 text-center text-base font-medium text-amber-900 hover:bg-amber-100"
        >
          {t("promotionsLink", { count: promotions.length })}
        </Link>
      )}

      {mall && (
        <section aria-labelledby="contacts-title" className="rounded-2xl bg-white px-4 py-4 text-sm shadow-sm">
          <h2 id="contacts-title" className="mb-2 font-medium text-zinc-500">
            {t("contactsTitle")}
          </h2>
          {address && <p className="mb-3">{address}</p>}
          <div className="flex flex-wrap gap-2">
            {mall.phone && (
              <ContactLink
                shop="mall"
                href={`tel:${mall.phone}`}
                className="rounded-full bg-zinc-100 px-3 py-2 font-medium hover:bg-zinc-200"
              >
                {t("call")}: {formatPhone(mall.phone)}
              </ContactLink>
            )}
            {mall.telegram && (
              <ContactLink
                shop="mall"
                href={`https://t.me/${mall.telegram}`}
                className="rounded-full bg-zinc-100 px-3 py-2 font-medium hover:bg-zinc-200"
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
