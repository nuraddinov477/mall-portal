// Analytics (F31, N16): what the endpoint accepts, and that the typed search text is never sent.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { Category, Shop } from "@/lib/catalog";
import { buildIndex, type SearchIndex } from "@/lib/search";
import { parseTrackEvent, searchKey } from "@/lib/track";
import { createTestDb } from "./db/test-db";

let categories: Category[];
let index: SearchIndex;

beforeAll(async () => {
  const db = await createTestDb();
  await db.exec(readFileSync(new URL("../supabase/seed.sql", import.meta.url), "utf8"));
  categories = (await db.query<Category>("select * from public.categories order by sort_order")).rows;
  const shops = (
    await db.query<Shop>(`select s.*, array_agg(sc.category_id) as category_ids
      from public.shops s join public.shop_categories sc on sc.shop_id = s.id group by s.id`)
  ).rows;
  index = buildIndex(shops, categories);
  await db.close();
});

describe("parseTrackEvent", () => {
  it("accepts a known metric with a simple key", () => {
    expect(parseTrackEvent('{"metric":"visit","key":""}')).toEqual({ metric: "visit", key: "" });
    expect(parseTrackEvent('{"metric":"search","key":"shop:qadam"}')).toEqual({ metric: "search", key: "shop:qadam" });
  });
  it("refuses everything else", () => {
    for (const body of ["", "null", "[]", "{}", '{"metric":"visit"}', '{"metric":"hack","key":""}', '{"metric":"visit","key":1}',
      '{"metric":"search","key":"<script>"}', '{"metric":"search","key":"Ali Valiyev"}', `{"metric":"visit","key":"${"a".repeat(400)}"}`]) {
      expect(parseTrackEvent(body), body).toBeNull();
    }
  });
});

describe("searchKey", () => {
  const key = (query: string) => searchKey(query, index, categories);
  it("names the shop, in either alphabet", () => {
    expect(key("qadam")).toBe("shop:qadam");
    expect(key("Қадам")).toBe("shop:qadam");
  });
  it("names the section for every section, in both languages", () => {
    for (const c of categories) {
      expect(key(c.name_uz)).toBe(`section:${c.slug}`);
      expect(key(c.name_ru)).toBe(`section:${c.slug}`);
    }
  });
  it("counts text that matches nothing as none, so a name or phone number is never sent", () => {
    expect(key("Ali Valiyev")).toBe("none");
    expect(key("+998 90 123 45 67")).toBe("none");
  });
  it("ignores an empty or one-letter search", () => {
    for (const query of ["", "  ", "a", "??"]) expect(key(query)).toBeNull();
  });
});
