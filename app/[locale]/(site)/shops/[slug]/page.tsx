import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { FloorPlanSvg } from "@/components/FloorPlanSvg";
import { PageTop } from "@/components/PageTop";
import { PromoBadge } from "@/components/PromoCard";
import { ShareButton } from "@/components/ShareButton";
import { ShopFloorMap } from "@/components/ShopFloorMap";
import { StructuredData } from "@/components/StructuredData";
import { ContactLink, TrackView } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog, type Shop } from "@/lib/catalog";
import { OpenBadge } from "@/components/OpenBadge";
import { shopArch } from "@/lib/photos";
import { getPromotions } from "@/lib/promotions";
import { sentences, shareMetadata, SITE_NAME } from "@/lib/share";
import { formatDateRange, formatHours, formatPhone, type Locale, pick } from "@/lib/format";

// After a change in the panel the next visitor waits for the new page. Without this line
// they get the one saved by the build, with a promotion that staff have already stopped.
export const ensureStatic = "navigation";

// One page per shop, built ahead of time.
export async function generateStaticParams() {
  const { shops } = await getCatalog();
  return shops.map((s) => ({ slug: s.slug }));
}

async function load(params: PageProps<"/[locale]/shops/[slug]">["params"]) {
  const { locale, slug } = await params;
  const catalog = await getCatalog();
  const shop = catalog.shops.find((s) => s.slug === slug);
  if (!shop) notFound();
  return { locale: locale as Locale, shop, catalog };
}

// "Demo" comes first: messengers cut a long description at the end.
async function about(locale: Locale, shop: Shop) {
  const t = await getTranslations("Share");
  const hours = formatHours(shop.opens_at, shop.closes_at);
  return {
    locale,
    path: `/shops/${shop.slug}`,
    title: t("title", { title: shop.name }),
    description: sentences([
      t("shopDescription"),
      pick(locale, shop.location_uz, shop.location_ru),
      hours && t("shopHours", { hours }),
      pick(locale, shop.description_uz, shop.description_ru),
    ]),
  };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/shops/[slug]">) {
  const { locale, shop } = await load(params);
  return shareMetadata(await about(locale, shop));
}

// E3, the shop page (F13, F16, F17), top to bottom as in docs/design/shop.html:
// name, place in words, hours and share next to the photo in the arch; phone and Telegram; map (kept high on a phone); its promotions; what it sells.
export default async function ShopPage({ params }: PageProps<"/[locale]/shops/[slug]">) {
  const { locale, shop, catalog } = await load(params);
  const t = await getTranslations("Shop");
  const promotions = (await getPromotions()).filter((p) => p.shop_id === shop.id);
  const floor = catalog.floors.find((f) => f.id === shop.floor_id);
  const location = pick(locale, shop.location_uz, shop.location_ru);
  const description = pick(locale, shop.description_uz, shop.description_ru);
  const hours = formatHours(shop.opens_at, shop.closes_at);
  const sections = catalog.categories.filter((c) => shop.category_ids.includes(c.id));
  const button = "flex-1 rounded-xl px-3 py-2 text-center text-base font-medium flex flex-col justify-center";

  return (
    <main className="flex w-full flex-1 flex-col">
      <TrackView metric="shop" trackKey={shop.slug} />
      <StructuredData
        {...await about(locale, shop)}
        crumbs={[
          { name: SITE_NAME, path: "" },
          ...sections.slice(0, 1).map((c) => ({ name: pick(locale, c.name_uz, c.name_ru), path: `/sections/${c.slug}` })),
          { name: shop.name, path: `/shops/${shop.slug}` },
        ]}
      />
      <PageTop title={shop.name} photo={shopArch(shop.image_path, sections.map((c) => c.slug))}>
        {location && <p className="mt-1 text-sm leading-snug font-semibold text-brand-100 lg:mt-4 lg:text-xl">{location}</p>}
        {hours && (
          // In Russian "closed now" takes a line of its own on a phone; it comes with JavaScript, so its place is kept.
          <p className={`mt-0.5 text-sm text-brand-100 lg:mt-2 lg:text-lg ${locale === "ru" ? "max-sm:min-h-[2lh]" : ""}`}>
            <span className="sr-only">{t("hours")}: </span>
            {hours}
            <span className="inline-block whitespace-nowrap"><OpenBadge opensAt={shop.opens_at} closesAt={shop.closes_at} /></span>
          </p>
        )}
        <ShareButton
          title={shop.name}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand-800 hover:bg-brand-50 lg:mt-5 lg:px-5 lg:py-2.5"
        />
      </PageTop>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-4 py-3 lg:grid lg:flex-none lg:grid-cols-[400px_1fr] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-8 lg:gap-y-4 lg:py-8">
      <div className="flex flex-wrap gap-2 big-text:flex-col">
          {shop.phone && (
            <ContactLink shop={shop.slug} href={`tel:${shop.phone}`} className={`${button} bg-brand-700 text-white hover:bg-brand-800`}>
              {t("call")}
              <span className="block text-sm font-normal whitespace-nowrap text-brand-50 max-sm:text-[13px]">{formatPhone(shop.phone)}</span>
            </ContactLink>
          )}
          {shop.telegram && (
            <ContactLink
              shop={shop.slug}
              href={`https://t.me/${shop.telegram}`}
              className={`${button} border border-brand-700 bg-white text-brand-800 hover:bg-brand-50`}
            >
              {t("telegram")}
            </ContactLink>
          )}
      </div>

      {floor && (
        <section aria-labelledby="map-title" className="flex flex-col gap-2 lg:col-start-2 lg:row-span-4 lg:row-start-1">
          <h2 id="map-title" className="sr-only">
            {t("onMap")}
          </h2>
          <ShopFloorMap
            shopFloorId={floor.id}
            shopName={shop.name}
            floors={catalog.floors.map((f) => ({
              id: f.id,
              label: pick(locale, f.name_uz, f.name_ru) ?? "",
              content: <FloorPlanSvg floor={f} shops={catalog.shops} locale={locale} selectedShopIds={[shop.id]} />,
            }))}
          />
          <Link href="/map" className="self-start text-sm font-medium text-brand-800 underline">
            {t("fullMap")}
          </Link>
        </section>
      )}

      {promotions.length > 0 && (
        <ul aria-label={t("promotions")} className="flex flex-col gap-2">
          {promotions.map((p) => {
            const terms = pick(locale, p.terms_uz, p.terms_ru);
            return (
              <li key={p.id} className="flex items-center gap-3 big-text:flex-wrap rounded-2xl border border-promo bg-promo-soft p-3">
                <PromoBadge terms={terms} className="shrink-0 text-lg" />
                <div className="min-w-0">
                  {terms && <p className="font-semibold whitespace-pre-line">{terms}</p>}
                  <p className="text-sm text-muted">{t("promotionDates", { dates: formatDateRange(p.starts_on, p.ends_on) })}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {(description || sections.length > 0) && (
        <dl className="flex flex-col gap-3 self-start rounded-2xl max-lg:w-full border border-line bg-white p-4 text-sm">
          {description && (
            <div>
              <dt className="text-muted">{t("about")}</dt>
              <dd className="text-base">{description}</dd>
            </div>
          )}
          {sections.length > 0 && (
            <div>
              <dt className="text-muted">{t("sections")}</dt>
              <dd className="flex flex-wrap gap-x-3">
                {sections.map((c) => (
                  <Link key={c.id} href={`/sections/${c.slug}`} className="text-base text-brand-700 underline">
                    {pick(locale, c.name_uz, c.name_ru)}
                  </Link>
                ))}
              </dd>
            </div>
          )}
        </dl>
      )}
      </div>
    </main>
  );
}
