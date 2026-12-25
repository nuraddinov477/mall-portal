import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ShopList } from "@/components/ShopList";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { sectionArch } from "@/lib/photos";

// The first visitor waits for the finished page, as on the shop page: a wrong section is a 404 at once.
export const ensureStatic = "navigation";

// One page per section, built ahead of time (F2, F8, F9).
export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

async function load(params: PageProps<"/[locale]/sections/[slug]">["params"]) {
  const { locale, slug } = await params;
  const catalog = await getCatalog();
  const category = catalog.categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return { locale: locale as Locale, category, catalog };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/sections/[slug]">) {
  const { locale, category } = await load(params);
  return { title: pick(locale, category.name_uz, category.name_ru) };
}

export default async function SectionPage({ params }: PageProps<"/[locale]/sections/[slug]">) {
  const { locale, category, catalog } = await load(params);
  const t = await getTranslations("Shops");
  const shops = catalog.shops.filter((s) => s.category_ids.includes(category.id));

  const photo = sectionArch(category.slug);

  return (
    <main className="flex w-full flex-1 flex-col">
      {/* The visitor has walked in through the section's door: the same photo, in the same arch. */}
      <div className="stage" data-section-stage>
        <div className="room">
          <h1 className="room-name">{pick(locale, category.name_uz, category.name_ru)}</h1>
          <div className="room-arch" aria-hidden>
            <picture>
              <source media="(min-width: 640px)" srcSet={photo.wide} />
              <img src={photo.phone} alt="" fetchPriority="high" />
            </picture>
          </div>
        </div>
        <div className="stage-floor room-floor" />
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 lg:py-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{t("found", { count: shops.length })}</p>
        {shops.some((s) => s.map_shape_id) && (
          <Link
            href={`/sections/${category.slug}/map`}
            className="rounded-full border border-brand-700 bg-white px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            {t("showOnMap")}
          </Link>
        )}
      </div>
      <ShopList shops={shops} floors={catalog.floors} />
      </div>
    </main>
  );
}
