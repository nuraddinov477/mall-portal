// Tests for the demo data (supabase/seed.sql) and the floor SVG files.
// They protect M4 ("the map always shows the right shop") and the fields
// the home page and the shop page need (F2, F9, F16), before the seed
// ever reaches the live database.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asOwner, asRole, createTestDb } from "./test-db";

const root = new URL("../../", import.meta.url);
const seedSql = readFileSync(new URL("supabase/seed.sql", root), "utf8");
const publicFile = (path: string) => fileURLToPath(new URL(`public${path}`, root));

let db: PGlite;

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(seedSql);
});

afterAll(async () => {
  await db?.close();
});

async function count(table: string): Promise<number> {
  const { rows } = await asOwner(db, (tx) =>
    tx.query<{ n: number }>(`select count(*)::int as n from public.${table}`),
  );
  return rows[0].n;
}

async function counts() {
  return {
    floors: await count("floors"),
    categories: await count("categories"),
    shops: await count("shops"),
    shop_categories: await count("shop_categories"),
    mall_info: await count("mall_info"),
    qr_codes: await count("qr_codes"),
  };
}

type Shop = {
  slug: string;
  level: number;
  svg_path: string;
  map_shape_id: string | null;
  [field: string]: unknown;
};

async function shops(): Promise<Shop[]> {
  const { rows } = await asOwner(db, (tx) =>
    tx.query<Shop>(`
      select s.*, f.level, f.svg_path
      from public.shops s join public.floors f on f.id = s.floor_id
      order by s.slug
    `),
  );
  return rows;
}

describe("demo data", () => {
  it("has 2 floors, 6 sections, 12 shops, 1 mall and 2 QR codes", async () => {
    expect(await counts()).toEqual({
      floors: 2,
      categories: 6,
      shops: 12,
      shop_categories: 15,
      mall_info: 1,
      qr_codes: 2,
    });
  });

  it("can be loaded again without errors or duplicates", async () => {
    const before = await counts();
    await db.exec(seedSql);
    expect(await counts()).toEqual(before);
  });

  it("puts 6 shops on each floor", async () => {
    const levels = (await shops()).map((s) => s.level);
    expect(levels.filter((l) => l === 1)).toHaveLength(6);
    expect(levels.filter((l) => l === 2)).toHaveLength(6);
  });

  it("gives every section at least one shop and every shop a section (F2)", async () => {
    const { rows } = await asOwner(db, (tx) =>
      tx.query(`
        select 'section ' || c.slug as empty from public.categories c
        where not exists (select 1 from public.shop_categories sc where sc.category_id = c.id)
        union all
        select 'shop ' || s.slug from public.shops s
        where not exists (select 1 from public.shop_categories sc where sc.shop_id = s.id)
      `),
    );
    expect(rows).toEqual([]);
  });

  it("has a children's shoe shop in both Bolalar and Oyoq kiyim (F9)", async () => {
    const { rows } = await asOwner(db, (tx) =>
      tx.query<{ slug: string }>(`
        select c.slug from public.shop_categories sc
        join public.shops s on s.id = sc.shop_id
        join public.categories c on c.id = sc.category_id
        where s.slug = 'kids-step' order by c.slug
      `),
    );
    expect(rows.map((r) => r.slug)).toEqual(["bolalar", "oyoq-kiyim"]);
  });

  it("fills every field the shop page shows (F16)", async () => {
    const required = [
      "name_alt", "description_uz", "description_ru", "location_uz", "location_ru",
      "opens_at", "closes_at", "phone", "image_path", "map_shape_id",
    ];
    const missing = (await shops()).flatMap((shop) =>
      required.filter((field) => shop[field] == null).map((field) => `${shop.slug}.${field}`),
    );
    expect(missing).toEqual([]);
  });

  it("points every floor plan and shop image to a file in public/", async () => {
    const paths = (await shops()).flatMap((s) => [s.svg_path, s.image_path as string]);
    const missing = [...new Set(paths)].filter((path) => !existsSync(publicFile(path)));
    expect(missing).toEqual([]);
  });

  it("puts each shop on its own shape in its floor's SVG, and leaves no shape empty (M4)", async () => {
    const all = await shops();
    for (const svgPath of [...new Set(all.map((s) => s.svg_path))]) {
      const svg = readFileSync(publicFile(svgPath), "utf8");
      const shapeIds = [...svg.matchAll(/<rect id="([a-z0-9-]+)" class="shop"/g)].map((m) => m[1]);
      const shopShapes = all.filter((s) => s.svg_path === svgPath).map((s) => s.map_shape_id);
      expect(shapeIds.length, svgPath).toBeGreaterThan(0);
      expect([...shopShapes].sort(), svgPath).toEqual([...shapeIds].sort());
    }
  });

  it("is fully visible to visitors through RLS", async () => {
    const { rows } = await asRole(db, "anon", (tx) =>
      tx.query<{ n: number }>("select count(*)::int as n from public.shops"),
    );
    expect(rows[0].n).toBe(12);
  });
});
