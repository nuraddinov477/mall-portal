import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Floor, Shop } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { shopPhoto } from "@/lib/photos";

// One row of a shop list (F8): image, name, floor and where it is.
export function ShopCard({ shop, floor, locale }: { shop: Shop; floor?: Floor; locale: Locale }) {
  const location = pick(locale, shop.location_uz, shop.location_ru);
  const photo = shopPhoto(shop.image_path);
  return (
    <Link
      href={`/shops/${shop.slug}`}
      className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm hover:border-brand-700"
    >
      {photo ? (
        <Image
          src={photo}
          alt=""
          width={56}
          height={56}
          unoptimized
          className="size-14 shrink-0 rounded-xl object-cover"
        />
      ) : (
        <span className="size-14 shrink-0 rounded-xl bg-stone-100" aria-hidden />
      )}
      <span className="min-w-0">
        <span className="block truncate text-base font-semibold">{shop.name}</span>
        {floor && (
          <span className="block text-sm font-medium text-brand-800">
            {pick(locale, floor.name_uz, floor.name_ru)}
          </span>
        )}
        {location && <span className="block truncate text-sm text-stone-500">{location}</span>}
      </span>
    </Link>
  );
}
