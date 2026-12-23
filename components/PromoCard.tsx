import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Shop } from "@/lib/catalog";
import { formatDateRange, type Locale, pick } from "@/lib/format";
import { promotionPhoto } from "@/lib/photos";
import { discountBadge, type Promotion } from "@/lib/promotions";

// The yellow mark on a promotion: "−20%", or the word when there is no percent.
export async function PromoBadge({ terms, className = "" }: { terms: string | null; className?: string }) {
  const t = await getTranslations("Promotions");
  return (
    <span className={`rounded-lg bg-promo px-2 py-0.5 font-bold text-foreground ${className}`}>
      {discountBadge(terms) ?? t("badge")}
    </span>
  );
}

// One promotion (F18-F20): photo with the yellow badge, whose it is, terms, dates.
// The whole card opens the shop. big: photo on top; otherwise a row with a small photo.
export async function PromoCard({ promotion, shop, mallName, big = false }: {
  promotion: Promotion; shop: Shop | null; mallName: string; big?: boolean;
}) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Promotions");
  const terms = pick(locale, promotion.terms_uz, promotion.terms_ru);
  const photo = promotionPhoto(promotion.image_path, shop?.image_path, big);
  const box = `flex h-full overflow-hidden rounded-2xl border border-line bg-white ${big ? "flex-col" : ""}`;
  const content = (
    <>
      <div className={`relative shrink-0 ${big ? "h-44 w-full sm:h-64 lg:h-auto lg:min-h-56 lg:flex-1" : "w-28 self-stretch"}`}>
        <Image src={photo} alt="" fill sizes={big ? "560px" : "112px"} unoptimized className="object-cover" />
        <PromoBadge terms={terms} className={big ? "absolute top-3 left-3 text-2xl" : "absolute top-2 left-2 text-sm"} />
      </div>
      <div className={`min-w-0 ${big ? "p-4" : "flex min-h-28 flex-col justify-center px-3 py-2.5"}`}>
        <p className={`font-bold ${big ? "text-lg" : ""}`}>{shop ? shop.name : t("wholeMall", { name: mallName })}</p>
        {terms && <p className={`whitespace-pre-line ${big ? "" : "text-sm"}`}>{terms}</p>}
        <p className="mt-1 text-xs text-muted">{t("dates", { dates: formatDateRange(promotion.starts_on, promotion.ends_on) })}</p>
      </div>
    </>
  );
  return shop ? (
    <Link href={`/shops/${shop.slug}`} className={`${box} hover:border-brand-700`}>{content}</Link>
  ) : (
    <div className={box}>{content}</div>
  );
}
