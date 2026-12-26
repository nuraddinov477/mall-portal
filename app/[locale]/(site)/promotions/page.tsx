import { getLocale, getTranslations } from "next-intl/server";
import { PageTop } from "@/components/PageTop";
import { PromoCard } from "@/components/PromoCard";
import { TrackView } from "@/components/Track";
import { getCatalog } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { getPromotions } from "@/lib/promotions";

export async function generateMetadata() {
  const t = await getTranslations("Promotions");
  return { title: t("title") };
}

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
