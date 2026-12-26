import { getLocale, getTranslations } from "next-intl/server";
import { Door } from "@/components/home/Door";
import { Gate } from "@/components/home/Gate";
import { HomePromotions } from "@/components/home/HomePromotions";
import { Reveal } from "@/components/home/Reveal";
import { type WayFloor, WayMap } from "@/components/home/WayMap";
import { OpenBadge } from "@/components/OpenBadge";
import { StructuredData } from "@/components/StructuredData";
import { type Catalog, getCatalog } from "@/lib/catalog";
import { loadFloorPlan, wrapLabel } from "@/lib/floorplan";
import { formatHours, type Locale, pick } from "@/lib/format";
import { homeBanner, sectionArch, sectionPhoto } from "@/lib/photos";
import { getPromotions } from "@/lib/promotions";
import { routeTo } from "@/lib/route";
import { shareMetadata } from "@/lib/share";

// Every floor with its shops and the way to each of them. The first way shown is the longest.
async function wayMap({ floors, shops }: Catalog, locale: Locale) {
  const initial: Record<number, string> = {};
  const list = await Promise.all(floors.map(async (floor): Promise<WayFloor> => {
    const plan = await loadFloorPlan(floor.svg_path);
    let longest = -1;
    const places = plan.shapes.map((shape) => {
      const shop = shops.find((s) => s.floor_id === floor.id && s.map_shape_id === shape.id);
      if (!shop) return { ...shape, shop: null };
      const route = routeTo(shape, plan);
      if ((route?.length ?? 0) > longest) {
        longest = route?.length ?? 0;
        initial[floor.id] = shop.slug;
      }
      return { ...shape, shop: { slug: shop.slug, name: shop.name, lines: wrapLabel(shop.name, shape.width, 8.2, 2), route } };
    });
    return { id: floor.id, name: pick(locale, floor.name_uz, floor.name_ru), viewBox: plan.viewBox, start: plan.start, places };
  }));
  return { floors: list, initial };
}

async function about() {
  const locale = await getLocale();
  const t = await getTranslations("Share");
  return { locale, path: "", title: t("homeTitle"), description: t("homeDescription") };
}

export const generateMetadata = async () => shareMetadata(await about());

// E1, the home page: a walk into the mall. The gate with the search (F1, F5) and today's hours
// (F3), the 6 sections as doors (F2), promotions (F18), the way to a shop on the
// map; address and contacts are in the footer. Movement and light are in home.css.
export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("HomePage");
  const [catalog, promotions] = await Promise.all([getCatalog(), getPromotions()]);
  const { categories, shops, floors, mall } = catalog;
  const mallName = mall ? pick(locale, mall.name_uz, mall.name_ru) : "";
  const hours = mall ? formatHours(mall.opens_at, mall.closes_at) : null;
  // Sorted by end date: the one that ends first is the big one.
  const shown = promotions.filter((p) => !p.shop_id || shops.some((s) => s.id === p.shop_id));
  const way = await wayMap(catalog, locale);

  return (
    <main className="flex w-full flex-1 flex-col">
      <StructuredData {...await about()} />
      <section aria-label={mallName} className="stage" data-stage>
        <div className="stage-inner">
          <div className="stage-text">
            {/* The Russian title takes two lines on a phone, but one while its font is still coming:
                the place is kept, so the gate under it does not jump. On a wide screen it is a
                little smaller than the Uzbek one, to stay on two lines. */}
            <h1 className={`text-[2.1rem] big-text:text-xl leading-[1.08] font-light tracking-tight text-balance ${locale === "ru" ? "max-sm:min-h-[2lh] lg:text-[clamp(3rem,5.4vw,4.4rem)]" : "lg:text-[clamp(3rem,5.4vw,4.75rem)]"}`}>{t("bannerTitle")}</h1>
            <p className="mt-2 text-sm text-brand-100 lg:mt-5 lg:text-lg">
              {t("bannerText", { shops: shops.length, floors: floors.length })}
              {hours && <span className="block lg:mt-1">{t("today", { hours })}<OpenBadge opensAt={mall!.opens_at} closesAt={mall!.closes_at} /></span>}
            </p>
            {/* A plain GET form works before JavaScript loads. */}
            <form action={`/${locale}/shops`} method="get" role="search" className="mt-3 flex rounded-full bg-white p-1 big-text:flex-col big-text:rounded-3xl lg:mt-7 lg:max-w-lg lg:p-1.5">
              <label htmlFor="q" className="sr-only">{t("searchLabel")}</label>
              <input
                id="q"
                name="q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder={t("searchPlaceholder")}
                className="min-w-0 flex-1 rounded-full px-4 py-2.5 text-base text-foreground outline-none placeholder:text-muted focus:ring-2 focus:ring-promo"
              />
              <button type="submit" className="rounded-full bg-brand-700 px-5 py-2.5 text-base font-semibold text-white hover:bg-brand-800">{t("searchButton")}</button>
            </form>
          </div>
          <Gate photo={homeBanner(mall?.banner_path)} />
        </div>
        <div className="stage-floor" />
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 pt-6 pb-10 lg:gap-20 lg:py-16">
        <section aria-labelledby="sections-title">
          <h2 id="sections-title" className="mb-4 text-2xl tracking-tight text-brand-900 lg:mb-7 lg:text-[2rem]">{t("sectionsTitle")}</h2>
          <Reveal threshold={0.25} data-doors>
            <ul className="grid grid-cols-2 gap-y-6 lg:grid-cols-3 lg:gap-y-10">
              {categories.map((category, i) => {
                const photo = sectionPhoto(category.slug) && sectionArch(category.slug);
                return (
                  <li key={category.id}>
                    <Door href={`/sections/${category.slug}`}>
                      <span className="door-frame">
                        <span className="door-arch" data-arch>
                          {photo && (
                            <picture>
                              <source media="(min-width: 640px)" srcSet={photo.wide} />
                              <img src={photo.phone} alt="" loading="lazy" style={{ transitionDelay: `${i * 110}ms` }} />
                            </picture>
                          )}
                        </span>
                      </span>
                      <span className="block px-1.5 pt-2.5 font-semibold group-hover:text-brand-700 lg:px-2.5 lg:text-lg">{pick(locale, category.name_uz, category.name_ru)}</span>
                      <span className="block px-1.5 text-sm text-muted lg:px-2.5">{t("shopsCount", { count: shops.filter((s) => s.category_ids.includes(category.id)).length })}</span>
                    </Door>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </section>
        {shown.length > 0 && <HomePromotions promotions={shown} shops={shops} mallName={mallName} />}
      </div>

      <section aria-label={t("mapButton")} className="bg-brand-700 text-white"><WayMap {...way} /></section>
    </main>
  );
}
