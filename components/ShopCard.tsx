import Image from "next/image";
import { Logo } from "@/components/Logo";
import { Link } from "@/i18n/navigation";
import type { Floor, Shop } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { shopPhoto } from "@/lib/photos";
import "./cards.css";

// One row of a shop list (F8): image, name, floor and where it is.
export function ShopCard({ shop, floor, locale }: { shop: Shop; floor?: Floor; locale: Locale }) {
  const location = pick(locale, shop.location_uz, shop.location_ru);
  const photo = shopPhoto(shop.image_path);
  return (
    <Link
      href={`/shops/${shop.slug}`}
      className="flex h-full items-end gap-3 rounded-2xl border border-line bg-white pt-2.5 pr-3 pl-3 big-text:flex-col-reverse big-text:items-center hover:border-brand-700"
    >
      {/* Never an empty arch: without a photo the logo stands in it. */}
      <span className="card-arch">
        {photo ? <Image src={photo} alt="" width={288} height={288} unoptimized /> : <Logo className="size-1/2" />}
      </span>
      <span className="min-w-0 self-center pb-2.5 big-text:self-stretch">
        <span className="block truncate big-text:whitespace-normal text-base font-semibold">{shop.name}</span>
        {floor && (
          <span className="block text-sm font-medium text-brand-800">
            {pick(locale, floor.name_uz, floor.name_ru)}
          </span>
        )}
        {location && <span className="block truncate big-text:whitespace-normal text-sm text-muted">{location}</span>}
      </span>
    </Link>
  );
}
