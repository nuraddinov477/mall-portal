import "server-only";
import { cache } from "react";
import type { PlaceOptions } from "@/lib/admin/catalog-form";
import type { Category, Floor, Mall, Shop } from "@/lib/catalog";
import { loadFloorPlan } from "@/lib/floorplan";
import { createUserClient } from "@/lib/supabase-server";

// Reads for the admin panel, as the signed-in staff member: RLS lets staff see
// hidden shops too. Call only after requireStaff() (lib/auth.ts).

export type AdminShop = Shop & { is_hidden: boolean };

const SHOP_COLUMNS =
  "id, slug, name, name_alt, keywords, description_uz, description_ru, location_uz, location_ru, " +
  "floor_id, map_shape_id, opens_at, closes_at, phone, telegram, image_path, is_hidden, shop_categories(category_id)";

type ShopRow = Omit<AdminShop, "category_ids"> & { shop_categories: { category_id: number }[] };

const toShop = ({ shop_categories, ...row }: ShopRow): AdminShop => ({
  ...row,
  category_ids: shop_categories.map((c) => c.category_id),
});

// cache(): one read per request, even when the page and the editor both ask.
export const getAdminCatalog = cache(async () => {
  const db = await createUserClient();
  const [floors, categories, shops] = await Promise.all([
    db.from("floors").select("id, level, name_uz, name_ru, svg_path").order("level").returns<Floor[]>(),
    db.from("categories").select("id, slug, name_uz, name_ru, sort_order").order("sort_order").returns<Category[]>(),
    db.from("shops").select(SHOP_COLUMNS).order("name").returns<ShopRow[]>(),
  ]);
  if (floors.error || categories.error || shops.error) throw new Error("Could not read the catalog");
  return { floors: floors.data, categories: categories.data, shops: shops.data.map(toShop) };
});

// Each floor with the shop shapes drawn in its SVG plan.
export async function getPlaces(floors: Floor[]): Promise<PlaceOptions> {
  return Promise.all(
    floors.map(async (floor) => ({
      floorId: floor.id,
      shapeIds: (await loadFloorPlan(floor.svg_path)).shapes.map((s) => s.id),
    })),
  );
}

export async function getAdminMall(): Promise<Mall | null> {
  const db = await createUserClient();
  const { data } = await db
    .from("mall_info")
    .select("name_uz, name_ru, address_uz, address_ru, phone, telegram, opens_at, closes_at, banner_path")
    .maybeSingle<Mall>();
  return data;
}
