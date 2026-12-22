import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FloorPlanSvg } from "@/components/FloorPlanSvg";
import { ContactLink, TrackView } from "@/components/Track";
import { ZoomableMap } from "@/components/ZoomableMap";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { OpenBadge } from "@/components/OpenBadge";
import { formatHours, formatPhone, type Locale, pick } from "@/lib/format";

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

// E3, the shop page (F13, F16, F17), top to bottom as in PRD section 8:
// name, place in words, map, picture, what it sells, hours, phone, Telegram.
export default async function ShopPage({ params }: PageProps<"/[locale]/shops/[slug]">) {
  const { locale, shop, catalog } = await load(params);
  const t = await getTranslations("Shop");
  const floor = catalog.floors.find((f) => f.id === shop.floor_id);
  const location = pick(locale, shop.location_uz, shop.location_ru);
  const description = pick(locale, shop.description_uz, shop.description_ru);
  const hours = formatHours(shop.opens_at, shop.closes_at);
  const sections = catalog.categories.filter((c) => shop.category_ids.includes(c.id));
  const button = "flex-1 rounded-xl px-4 py-3 text-center text-base font-medium";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-4">
      <TrackView metric="shop" trackKey={shop.slug} />
      <div>
        <h1 className="text-2xl font-semibold">{shop.name}</h1>
        {location && <p className="mt-1 text-base font-medium text-teal-800">{location}</p>}
      </div>

      {floor && (
        <section aria-labelledby="map-title" className="flex flex-col gap-2">
          <h2 id="map-title" className="sr-only">
            {t("onMap")}
          </h2>
          <ZoomableMap>
            <FloorPlanSvg floor={floor} shops={catalog.shops} locale={locale} selectedShopId={shop.id} />
          </ZoomableMap>
          <Link href="/map" className="self-start text-sm font-medium text-teal-800 underline">
            {t("fullMap")}
          </Link>
        </section>
      )}

      <section className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm">
        {shop.image_path && (
          <Image src={shop.image_path} alt="" width={96} height={96} unoptimized className="size-24 shrink-0 rounded-2xl" />
        )}
        <dl className="flex min-w-0 flex-col gap-2 text-sm">
          {description && (
            <div>
              <dt className="text-zinc-500">{t("about")}</dt>
              <dd className="text-base">{description}</dd>
            </div>
          )}
          {hours && (
            <div>
              <dt className="text-zinc-500">{t("hours")}</dt>
              <dd className="text-base">
                {hours}
                <OpenBadge opensAt={shop.opens_at} closesAt={shop.closes_at} />
              </dd>
            </div>
          )}
          {sections.length > 0 && (
            <div>
              <dt className="text-zinc-500">{t("sections")}</dt>
              <dd className="flex flex-wrap gap-x-3">
                {sections.map((c) => (
                  <Link key={c.id} href={`/sections/${c.slug}`} className="text-base text-teal-800 underline">
                    {pick(locale, c.name_uz, c.name_ru)}
                  </Link>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {(shop.phone || shop.telegram) && (
        <div className="flex gap-2">
          {shop.phone && (
            <ContactLink shop={shop.slug} href={`tel:${shop.phone}`} className={`${button} bg-teal-700 text-white hover:bg-teal-800`}>
              {t("call")}
              <span className="block text-sm font-normal text-teal-50">{formatPhone(shop.phone)}</span>
            </ContactLink>
          )}
          {shop.telegram && (
            <ContactLink
              shop={shop.slug}
              href={`https://t.me/${shop.telegram}`}
              className={`${button} border border-teal-700 bg-white text-teal-800 hover:bg-teal-50`}
            >
              {t("telegram")}
            </ContactLink>
          )}
        </div>
      )}
    </main>
  );
}
