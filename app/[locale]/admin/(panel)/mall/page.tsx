import { getLocale, getTranslations } from "next-intl/server";
import { MallForm } from "@/components/admin/MallForm";
import { getAdminMall } from "@/lib/admin/catalog-data";
import { requireStaff } from "@/lib/auth";

export const instant = false;

// E14: hours, address, contacts (F36). The banner image comes later.
export default async function AdminMallPage() {
  await requireStaff(await getLocale());
  const t = await getTranslations("Admin");
  const mall = await getAdminMall();
  return (
    <>
      <h1 className="text-xl font-semibold">{t("mall.title")}</h1>
      <MallForm mall={mall} />
      <p className="text-sm text-stone-600">{t("mall.bannerLater")}</p>
    </>
  );
}
