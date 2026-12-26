import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { SITE_NAME } from "@/lib/share";
import { IMAGE_SIZE, shareImage } from "@/lib/share-image";

export const alt = SITE_NAME;
export const size = IMAGE_SIZE;
export const contentType = "image/png";

// The shop's name, its place and its own photo.
export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const shop = (await getCatalog()).shops.find((s) => s.slug === slug);
  if (!shop) notFound();
  return shareImage({ locale, title: shop.name, text: pick(locale as Locale, shop.location_uz, shop.location_ru), photo: shop.image_path });
}
