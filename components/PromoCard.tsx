import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Gift } from "@/components/Gift";
import { Link } from "@/i18n/navigation";
import type { Shop } from "@/lib/catalog";
import { formatDateRange, type Locale, pick } from "@/lib/format";
import { promotionPhoto } from "@/lib/photos";
import { discountBadge, type Promotion, promotionMark } from "@/lib/promotions";
import "./cards.css";

// The yellow mark on a promotion: "−20%", or the word when there is no percent.
export async function PromoBadge({ terms, className = "" }: { terms: string | null; className?: string }) {
  const t = await getTranslations("Promotions");
  return (
    <span className={`rounded-lg bg-promo px-2 py-0.5 font-bold text-foreground ${className}`}>
      {discountBadge(terms) ?? t("badge")}
    </span>
  );
}

// One promotion (F18-F20): photo in an arch, the mark (percent or gift), whose it is, terms, dates.
// The whole card opens the shop.
export async function PromoCard({ promotion, shop, mallName }: { promotion: Promotion; shop: Shop | null; mallName: string }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Promotions");
  const terms = pick(locale, promotion.terms_uz, promotion.terms_ru);
  const box = "flex h-full items-end gap-4 overflow-hidden rounded-2xl border border-line bg-white pt-3 pr-3 pl-4 big-text:flex-col-reverse big-text:items-center";
  const content = (
    <>
      <span className="card-arch card-arch-large">
        <Image src={promotionPhoto(promotion.image_path, shop?.image_path)} alt="" width={288} height={288} unoptimized />
      </span>
      <div className="min-w-0 self-center pb-3 big-text:max-w-full big-text:self-stretch">
        <p className="text-3xl leading-tight font-light tracking-tight text-brand-700">{promotionMark(terms) ?? <Gift label={t("badge")} />}</p>
        <p className="font-semibold">{shop ? shop.name : t("wholeMall", { name: mallName })}</p>
        {terms && <p className="text-sm whitespace-pre-line">{terms}</p>}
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
