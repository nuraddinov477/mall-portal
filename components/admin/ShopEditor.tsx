import { getLocale, getTranslations } from "next-intl/server";
import { PhotoForm } from "@/components/admin/PhotoForm";
import { ShopForm } from "@/components/admin/ShopForm";
import { Link } from "@/i18n/navigation";
import { type AdminShop, getAdminCatalog, getPlaces } from "@/lib/admin/catalog-data";
import { type Locale, pick } from "@/lib/format";
import { largeShopPhoto } from "@/lib/photos";

// Shared by "new shop" and "edit shop": loads the choices the form needs.
export async function ShopEditor({ shop, saved }: { shop: AdminShop | null; saved: boolean }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Admin");
  const { floors, categories, shops } = await getAdminCatalog();
  const places = await getPlaces(floors);
  // Shapes already used by other shops, so the form can mark them as taken.
  const taken = Object.fromEntries(
    shops.filter((s) => s.id !== shop?.id && s.map_shape_id).map((s) => [`${s.floor_id}:${s.map_shape_id}`, s.name]),
  );

  return (
    <>
      <Link href="/admin/shops" className="text-sm text-brand-800 underline">
        ← {t("shops.back")}
      </Link>
      <h1 className="text-xl font-semibold">{shop ? t("shops.editTitle") : t("shops.newTitle")}</h1>
      {shop && !shop.is_hidden && (
        <Link href={`/shops/${shop.slug}`} className="text-sm text-brand-800 underline">
          {t("shops.view")}
        </Link>
      )}
      {shop ? (
        <PhotoForm key={shop.id} kind="shop" target={String(shop.id)} current={largeShopPhoto(shop.image_path)} />
      ) : (
        <p className="text-sm text-stone-600">{t("photo.newShopHint")}</p>
      )}
      <ShopForm
        shop={shop}
        saved={saved}
        floors={floors.map((f) => ({ id: f.id, name: pick(locale, f.name_uz, f.name_ru) }))}
        places={places}
        taken={taken}
        categories={categories.map((c) => ({ id: c.id, name: pick(locale, c.name_uz, c.name_ru) }))}
      />
    </>
  );
}
