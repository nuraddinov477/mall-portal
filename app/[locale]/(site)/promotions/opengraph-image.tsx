import { getTranslations } from "next-intl/server";
import { SITE_NAME } from "@/lib/share";
import { IMAGE_SIZE, shareImage } from "@/lib/share-image";

export const alt = SITE_NAME;
export const size = IMAGE_SIZE;
export const contentType = "image/png";

// No percents or dates: messengers keep this picture for long, and a promotion ends or is stopped.
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Share" });
  return shareImage({ locale, title: t("promotionsHeading"), text: t("promotionsText"), photo: null, fallback: "inside.jpg" });
}
