import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getAdminCatalog } from "@/lib/admin/catalog-data";
import { requireStaff } from "@/lib/auth";
import { type Locale, pick } from "@/lib/format";

export const instant = false;

// E9: every shop, hidden ones too (F28).
export default async function AdminShopsPage() {
  const locale = (await getLocale()) as Locale;
  await requireStaff(locale);
  const t = await getTranslations("Admin");
  const { floors, shops } = await getAdminCatalog();
  const floorName = new Map(floors.map((f) => [f.id, pick(locale, f.name_uz, f.name_ru)]));

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t("shops.title")}</h1>
        <Link href="/admin/shops/new" className="rounded-xl bg-brand-700 px-4 py-2 font-medium text-white hover:bg-brand-800">
          {t("shops.add")}
        </Link>
      </div>
      <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
        {shops.map((shop) => (
          <li key={shop.id} className="flex items-center justify-between gap-3 p-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{shop.name}</p>
              <p className="text-sm text-stone-600">
                {floorName.get(shop.floor_id)} · {shop.map_shape_id ?? t("shops.noPlace")}
                {shop.is_hidden && <span className="text-amber-700"> · {t("shops.hidden")}</span>}
              </p>
            </div>
            <Link href={`/admin/shops/${shop.id}`} className="shrink-0 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-100">
              {t("shops.edit")}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
