import { getTranslations } from "next-intl/server";
import { getCatalog } from "@/lib/catalog";
import { SITE_NAME } from "@/lib/share";
import { IMAGE_SIZE, shareImage } from "@/lib/share-image";

export const alt = SITE_NAME;
export const size = IMAGE_SIZE;
export const contentType = "image/png";

// The home page, and every page without a picture of its own.
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Share" });
  const { mall } = await getCatalog();
  return shareImage({ locale, title: t("homeHeading"), text: t("homeText"), photo: mall?.banner_path ?? null, fallback: "gate.jpg" });
}
