import { getLocale } from "next-intl/server";
import { ShopEditor } from "@/components/admin/ShopEditor";
import { requireStaff } from "@/lib/auth";

export const instant = false;

export default async function NewShopPage() {
  await requireStaff(await getLocale());
  return <ShopEditor shop={null} saved={false} />;
}
