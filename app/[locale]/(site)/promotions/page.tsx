import { getLocale, getTranslations } from "next-intl/server";
import { PageTop } from "@/components/PageTop";
import { PromoCard } from "@/components/PromoCard";
import { StructuredData } from "@/components/StructuredData";
import { TrackView } from "@/components/Track";
import { getCatalog } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { getPromotions } from "@/lib/promotions";
import { shareMetadata, SITE_NAME } from "@/lib/share";

async function about() {
  const locale = await getLocale();
  const t = await getTranslations("Share");
  return { locale, path: "/promotions", title: t("title", { title: t("promotionsHeading") }), description: t("promotionsDescription") };
}

export const generateMetadata = async () => shareMetadata(await about());

// E5: current promotions (F18–F20): photo, dates, terms and whose it is.
export default async function PromotionsPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Promotions");
  const [promotions, { shops, mall }] = await Promise.all([getPromotions(), getCatalog()]);
  const shopById = new Map(shops.map((s) => [s.id, s]));
  const mallName = mall ? pick(locale, mall.name_uz, mall.name_ru) : "";

  return (
    <main className="flex w-full flex-1 flex-col">
      <TrackView metric="promotion" />
      <StructuredData {...await about()} crumbs={[{ name: SITE_NAME, path: "" }, { name: t("title"), path: "/promotions" }]} />
      <PageTop title={t("title")} />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 lg:py-8">
      {promotions.length === 0 && <p className="text-stone-600">{t("empty")}</p>}
      <ul className="grid gap-3 lg:grid-cols-2">
        {promotions.map((promotion) => {
          const shop = promotion.shop_id ? shopById.get(promotion.shop_id) : null;
          if (promotion.shop_id && !shop) return null;
          return (
            <li key={promotion.id}>
              <PromoCard promotion={promotion} shop={shop ?? null} mallName={mallName} />
            </li>
          );
        })}
      </ul>
      </div>
    </main>
  );
}
