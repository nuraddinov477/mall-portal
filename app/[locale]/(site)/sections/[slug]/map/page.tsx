import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { BannerTitle } from "@/components/BannerTitle";
import { FloorPlanSvg } from "@/components/FloorPlanSvg";
import { FloorTabs } from "@/components/FloorTabs";
import { MapLegend } from "@/components/MapLegend";
import { ZoomableMap } from "@/components/ZoomableMap";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";

// As on the section page: the first visitor after a change waits for the new page.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

async function load(params: PageProps<"/[locale]/sections/[slug]/map">["params"]) {
  const { locale, slug } = await params;
  const catalog = await getCatalog();
  const category = catalog.categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return { locale: locale as Locale, category, catalog };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/sections/[slug]/map">) {
  const { locale, category } = await load(params);
  const t = await getTranslations("Map");
  return { title: `${pick(locale, category.name_uz, category.name_ru)}: ${t("title")}` };
}

// Every shop of one section marked on the map (F37). It opens on the first floor that has
// one; the number on each floor button says where the others are.
export default async function SectionMapPage({ params }: PageProps<"/[locale]/sections/[slug]/map">) {
  const { locale, category, catalog } = await load(params);
  const t = await getTranslations("Map");
  const name = pick(locale, category.name_uz, category.name_ru);
  const marked = catalog.shops.filter((s) => s.map_shape_id && s.category_ids.includes(category.id));
  const countOn = (floorId: number) => marked.filter((s) => s.floor_id === floorId).length;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pb-4">
      <BannerTitle title={name} />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-8">
        <FloorTabs
          initial={Math.max(0, catalog.floors.findIndex((f) => countOn(f.id) > 0))}
          tabs={catalog.floors.map((floor) => ({
            key: floor.id,
            label: `${pick(locale, floor.name_uz, floor.name_ru)} (${countOn(floor.id)})`,
            content: (
              <ZoomableMap>
                <FloorPlanSvg floor={floor} shops={catalog.shops} locale={locale} selectedShopIds={marked.map((s) => s.id)} />
              </ZoomableMap>
            ),
          }))}
        />
        <div className="flex flex-col gap-4">
          <p className="text-sm text-stone-600">{t("sectionHint", { section: name, count: marked.length })}</p>
          <Link href={`/sections/${category.slug}`} className="self-start text-sm font-medium text-brand-800 underline">
            {t("toList")}
          </Link>
          <MapLegend />
        </div>
      </div>
    </main>
  );
}
