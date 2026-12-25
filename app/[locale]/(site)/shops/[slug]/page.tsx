import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BannerTitle } from "@/components/BannerTitle";
import { FloorPlanSvg } from "@/components/FloorPlanSvg";
import { PromoBadge } from "@/components/PromoCard";
import { ShareButton } from "@/components/ShareButton";
import { ShopFloorMap } from "@/components/ShopFloorMap";
import { ContactLink, TrackView } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { OpenBadge } from "@/components/OpenBadge";
import { shopPhoto } from "@/lib/photos";
import { getPromotions } from "@/lib/promotions";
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

export async function generateMetadata({ params }: PageProps<"/[locale]/shops/[slug]">) {
  const { locale, shop } = await load(params);
  return { title: shop.name, description: pick(locale, shop.description_uz, shop.description_ru) };
}

// E3, the shop page (F13, F16, F17), top to bottom as in docs/design/shop.html:
// name and share on the banner; picture, place in words and hours; phone and Telegram; map (kept high on a phone); its promotions; what it sells.
export default async function ShopPage({ params }: PageProps<"/[locale]/shops/[slug]">) {
  const { locale, shop, catalog } = await load(params);
  const t = await getTranslations("Shop");
  const promotions = (await getPromotions()).filter((p) => p.shop_id === shop.id);
  const floor = catalog.floors.find((f) => f.id === shop.floor_id);
  const location = pick(locale, shop.location_uz, shop.location_ru);
  const description = pick(locale, shop.description_uz, shop.description_ru);
  const hours = formatHours(shop.opens_at, shop.closes_at);
  const photo = shopPhoto(shop.image_path);
  const sections = catalog.categories.filter((c) => shop.category_ids.includes(c.id));
  const button = "flex-1 rounded-xl px-3 py-2 text-center text-base font-medium flex flex-col justify-center";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-4 pb-4 lg:grid lg:flex-none lg:grid-cols-[400px_1fr] lg:grid-rows-[auto_auto_auto_auto_1fr] lg:gap-x-8 lg:gap-y-4">
      <TrackView metric="shop" trackKey={shop.slug} />
      <div className="lg:col-span-2">
        <BannerTitle title={shop.name}>
          <ShareButton
            title={shop.name}
            className="flex shrink-0 items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50"
          />
        </BannerTitle>
      </div>
      <div className="flex items-center gap-3 lg:gap-4">
        {photo && (
          // On the first screen, so not lazy; the banner photo is larger and goes first.
          <Image src={photo} alt="" width={96} height={96} unoptimized loading="eager" className="size-16 shrink-0 rounded-2xl object-cover lg:size-24" />
        )}
        <div className="min-w-0">
          {location && <p className="leading-snug font-semibold text-brand-700">{location}</p>}
          {hours && (
            <p className="text-sm text-muted">
              <span className="sr-only">{t("hours")}: </span>
              {hours}
              <OpenBadge opensAt={shop.opens_at} closesAt={shop.closes_at} />
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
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
        <section aria-labelledby="map-title" className="flex flex-col gap-2 lg:col-start-2 lg:row-span-4 lg:row-start-2">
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
              <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-promo bg-promo-soft p-3">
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
    </main>
  );
}
