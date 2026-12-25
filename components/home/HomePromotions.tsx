import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Reveal } from "@/components/home/Reveal";
import { Link } from "@/i18n/navigation";
import type { Shop } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { promotionPhoto } from "@/lib/photos";
import { discountBadge, type Promotion } from "@/lib/promotions";

const LISTED = 4;

// Instead of a percent when the terms name none ("the second coffee free"). As tall as the digits' line.
function Gift({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={label} className="h-[1em] w-[1em]" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M3.5 8.5h17v4h-17zM5 12.5h14v8H5zM12 8.5v12M12 8.5c-2.2 0-5-.6-5-2.9C7 4.2 8 3.5 9 3.5c1.9 0 3 2.5 3 5zM12 8.5c2.2 0 5-.6 5-2.9 0-1.4-1-2.1-2-2.1-1.9 0-3 2.5-3 5z" />
    </svg>
  );
}

// Promotions on the home page (F18): the one that ends first is big, the next ones are a list.
export async function HomePromotions({ promotions, shops, mallName }: { promotions: Promotion[]; shops: Shop[]; mallName: string }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("HomePage");
  const words = await getTranslations("Promotions");
  const cards = promotions.slice(0, LISTED + 1).map((p) => {
    const shop = shops.find((s) => s.id === p.shop_id) ?? null;
    const terms = pick(locale, p.terms_uz, p.terms_ru);
    return {
      id: p.id, terms, shop,
      name: shop?.name ?? words("wholeMall", { name: mallName }),
      // "-20%" or "1+1"; a gift when the terms name neither.
      mark: discountBadge(terms) ?? terms?.match(/(?<!\d)\d\s?\+\s?\d(?!\d)/)?.[0].replace(/\s/g, "") ?? null,
      until: t("until", { date: p.ends_on.split("-").reverse().join(".") }),
      photo: promotionPhoto(p.image_path, shop?.image_path, true),
      small: promotionPhoto(p.image_path, shop?.image_path),
    };
  });
  const [big, ...rest] = cards;
  const wrap = (card: (typeof cards)[number], className: string, children: React.ReactNode) =>
    card.shop ? <Link href={`/shops/${card.shop.slug}`} className={className}>{children}</Link> : <div className={className}>{children}</div>;

  return (
    <section aria-labelledby="promotions-title">
      <div className="mb-4 flex items-baseline justify-between gap-3 lg:mb-7">
        <h2 id="promotions-title" className="text-2xl tracking-tight text-brand-900 lg:text-[2rem]">{t("promotionsTitle")}</h2>
        <Link href="/promotions" className="py-1 text-brand-700 underline underline-offset-4">{t("promotionsLink", { count: promotions.length })}</Link>
      </div>
      <div className={`grid gap-4 lg:gap-14 ${rest.length > 0 ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
        <Reveal threshold={0.4} data-big>
          {wrap(big, "group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-lg bg-brand-900 p-5 text-white lg:min-h-100 lg:p-10", (
            <>
              <span className="promo-arch"><Image src={big.photo} alt="" width={600} height={400} unoptimized className="h-full w-full object-cover" /></span>
              <span className="relative w-3/5 text-[3.6rem] leading-none font-light tracking-tighter text-promo lg:w-7/12 lg:text-[6.5rem]">{big.mark ?? <Gift label={words("badge")} />}</span>
              <span className="relative mt-3 w-[55%] text-lg leading-snug lg:text-2xl">
                {big.name}{big.terms && <span className="mt-1 block text-base whitespace-pre-line text-brand-100 lg:text-xl">{big.terms}</span>}
              </span>
              <span className="relative mt-3 text-sm text-brand-100">{big.until}</span>
            </>
          ))}
        </Reveal>
        {rest.length > 0 && (
          <ul className="flex flex-col border-b border-line">
            {rest.map((card) => (
              <li key={card.id} className="flex flex-1 border-t border-line">
                {wrap(card, "group grid w-full grid-cols-[4.25rem_auto_1fr] items-center gap-3 py-3 lg:grid-cols-[5.25rem_auto_1fr] lg:gap-4", (
                  <>
                    <span className="text-[1.6rem] font-light tracking-tight text-brand-700 lg:text-3xl">{card.mark ?? <Gift label={words("badge")} />}</span>
                    <span className="promo-small"><Image src={card.small} alt="" width={288} height={288} unoptimized /></span>
                    <span className="min-w-0">
                      <span className="block font-semibold group-hover:underline">{card.name}</span>
                      {card.terms && <span className="block whitespace-pre-line">{card.terms}</span>}
                      <span className="block text-sm text-muted">{card.until}</span>
                    </span>
                  </>
                ))}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
