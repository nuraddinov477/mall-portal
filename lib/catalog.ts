import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase";

export type Floor = {
  id: number;
  level: number;
  name_uz: string;
  name_ru: string | null;
  svg_path: string;
};

export type Category = {
  id: number;
  slug: string;
  name_uz: string;
  name_ru: string;
  sort_order: number;
};

export type Shop = {
  id: number;
  slug: string;
  name: string;
  name_alt: string | null;
  keywords: string[];
  description_uz: string | null;
  description_ru: string | null;
  location_uz: string | null;
  location_ru: string | null;
  floor_id: number;
  map_shape_id: string | null;
  opens_at: string | null;
  closes_at: string | null;
  phone: string | null;
  telegram: string | null;
  image_path: string | null;
  category_ids: number[];
};

export type Mall = {
  name_uz: string;
  name_ru: string | null;
  address_uz: string | null;
  address_ru: string | null;
  phone: string | null;
  telegram: string | null;
  opens_at: string | null;
  closes_at: string | null;
  banner_path: string | null;
};

export type Catalog = {
  floors: Floor[];
  categories: Category[];
  shops: Shop[];
  mall: Mall | null;
};

// The whole public catalog in one cached read: 12 demo shops are a few KB,
// so every page gets all of it and filtering happens in memory.
// Pages are prerendered from this data; it refreshes in the background
// at most every hour, and Stage 2 will refresh it on save via the tag.
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const db = createPublicClient();
  const [floors, categories, shops, mall] = await Promise.all([
    db.from("floors").select("id, level, name_uz, name_ru, svg_path").order("level"),
    db.from("categories").select("id, slug, name_uz, name_ru, sort_order").order("sort_order"),
    db
      .from("shops")
      .select(
        "id, slug, name, name_alt, keywords, description_uz, description_ru, location_uz, location_ru, " +
          "floor_id, map_shape_id, opens_at, closes_at, phone, telegram, image_path, shop_categories(category_id)",
      )
      .order("name"),
    db
      .from("mall_info")
      .select("name_uz, name_ru, address_uz, address_ru, phone, telegram, opens_at, closes_at, banner_path")
      .maybeSingle(),
  ]);

  // Fail the build loudly instead of publishing an empty site.
  for (const result of [floors, categories, shops, mall]) {
    if (result.error) throw new Error(`Catalog read failed: ${result.error.message}`);
  }

  type ShopRow = Omit<Shop, "category_ids"> & { shop_categories: { category_id: number }[] };
  return {
    floors: floors.data as Floor[],
    categories: categories.data as Category[],
    shops: (shops.data as unknown as ShopRow[]).map(({ shop_categories, ...shop }) => ({
      ...shop,
      category_ids: shop_categories.map((link) => link.category_id),
    })),
    mall: mall.data as Mall | null,
  };
}
