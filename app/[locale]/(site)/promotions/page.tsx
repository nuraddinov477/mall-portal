import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { TrackView } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { formatDateRange, type Locale, pick } from "@/lib/format";
import { getPromotions } from "@/lib/promotions";

export async function generateMetadata() {
  const t = await getTranslations("Promotions");
  return { title: t("title") };
}

// E5: current promotions (F18–F20): picture, dates, terms and whose it is.
export default async function PromotionsPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Promotions");
  const [promotions, { shops, mall }] = await Promise.all([getPromotions(), getCatalog()]);
  const shopById = new Map(shops.map((s) => [s.id, s]));
  const mallName = mall ? pick(locale, mall.name_uz, mall.name_ru) : "";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-4">
      <TrackView metric="promotion" />
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      {promotions.length === 0 && <p className="text-zinc-600">{t("empty")}</p>}
      <ul className="flex flex-col gap-3">
        {promotions.map((promotion) => {
          const shop = promotion.shop_id ? shopById.get(promotion.shop_id) : null;
          if (promotion.shop_id && !shop) return null;
          return (
            <li key={promotion.id} className="flex gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              {promotion.image_path ? (
                <Image src={promotion.image_path} alt="" width={96} height={96} unoptimized className="size-24 shrink-0 rounded-xl object-cover" />
              ) : (
                <div aria-hidden className="flex size-24 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-3xl font-semibold text-teal-700">
                  %
                </div>
              )}
              <div className="min-w-0">
                {shop ? (
                  <Link href={`/shops/${shop.slug}`} className="font-semibold text-teal-800 underline">
                    {shop.name}
                  </Link>
                ) : (
                  <p className="font-semibold">{t("wholeMall", { name: mallName })}</p>
                )}
                <p className="mt-1 text-sm text-zinc-600">{t("dates", { dates: formatDateRange(promotion.starts_on, promotion.ends_on) })}</p>
                <p className="mt-2 whitespace-pre-line">{pick(locale, promotion.terms_uz, promotion.terms_ru)}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
