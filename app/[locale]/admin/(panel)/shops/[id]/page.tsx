import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ShopEditor } from "@/components/admin/ShopEditor";
import { getAdminCatalog } from "@/lib/admin/catalog-data";
import { requireStaff } from "@/lib/auth";

export const instant = false;

export default async function EditShopPage({ params, searchParams }: PageProps<"/[locale]/admin/shops/[id]">) {
  await requireStaff(await getLocale());
  const { id } = await params;
  const shop = (await getAdminCatalog()).shops.find((s) => String(s.id) === id);
  if (!shop) notFound();
  const { saved } = await searchParams;
  return <ShopEditor shop={shop} saved={saved === "1"} />;
}
