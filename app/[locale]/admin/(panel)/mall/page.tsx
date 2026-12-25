import { getLocale, getTranslations } from "next-intl/server";
import { MallForm } from "@/components/admin/MallForm";
import { PhotoForm } from "@/components/admin/PhotoForm";
import { getAdminMall } from "@/lib/admin/catalog-data";
import { requireStaff } from "@/lib/auth";
import { homeBanner } from "@/lib/photos";

export const instant = false;

// E14: hours, address, contacts (F36). The banner photo has a form of its own.
export default async function AdminMallPage() {
  await requireStaff(await getLocale());
  const t = await getTranslations("Admin");
  const mall = await getAdminMall();
  return (
    <>
      <h1 className="text-xl font-semibold">{t("mall.title")}</h1>
      <PhotoForm kind="banner" target="mall" current={homeBanner(mall?.banner_path).wide} />
      <MallForm mall={mall} />
    </>
  );
}
