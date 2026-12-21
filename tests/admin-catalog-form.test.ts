// Tests for lib/admin/catalog-form.ts. They protect what the shop and mall
// forms send to the database (F28, F36, N15): a shop can only be placed on a
// shape that exists on its own floor, phones and Telegram names are cleaned
// up, and bad values come back as field errors instead of database errors.
import { describe, expect, it } from "vitest";
import {
  type PlaceOptions,
  normalizePhone,
  normalizeTelegram,
  parseMallForm,
  parseShopForm,
  slugify,
} from "@/lib/admin/catalog-form";

const PLACES: PlaceOptions = [
  { floorId: 1, shapeIds: ["shop-101", "shop-102"] },
  { floorId: 2, shapeIds: ["shop-201"] },
];
const CATEGORY_IDS = [10, 11];

function form(fields: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    for (const v of Array.isArray(value) ? value : [value]) data.append(key, v);
  }
  return data;
}

const VALID = { name: "Qadam Shoes", place: "1:shop-101", category: ["10", "11"] };

describe("parseShopForm", () => {
  it("accepts a minimal shop and fills in the slug", () => {
    const result = parseShopForm(form(VALID), PLACES, CATEGORY_IDS);
    expect(result.ok && result.value).toMatchObject({
      name: "Qadam Shoes",
      slug: "qadam-shoes",
      floor_id: 1,
      map_shape_id: "shop-101",
      category_ids: [10, 11],
      is_hidden: false,
    });
  });

  it("allows a shop without a place on the map yet", () => {
    const result = parseShopForm(form({ ...VALID, place: "2:" }), PLACES, CATEGORY_IDS);
    expect(result.ok && result.value).toMatchObject({ floor_id: 2, map_shape_id: null });
  });

  it.each([
    ["a shape from another floor", "2:shop-101"],
    ["a shape that is not on any plan", "1:shop-999"],
    ["an unknown floor", "9:"],
  ])("refuses %s", (_label, place) => {
    expect(parseShopForm(form({ ...VALID, place }), PLACES, CATEGORY_IDS)).toEqual({
      ok: false,
      errors: { place: "invalid" },
    });
  });

  it("refuses a category that does not exist", () => {
    const result = parseShopForm(form({ ...VALID, category: ["10", "99"] }), PLACES, CATEGORY_IDS);
    expect(result).toEqual({ ok: false, errors: { categories: "invalid" } });
  });

  it("returns every bad field at once", () => {
    const result = parseShopForm(
      form({ name: "", place: "1:", slug: "Bad Slug", phone: "12", telegram: "@ab", opens_at: "10:00" }),
      PLACES,
      CATEGORY_IDS,
    );
    expect(result.ok ? {} : result.errors).toEqual({
      name: "required",
      slug: "invalid",
      phone: "invalid",
      telegram: "invalid",
      hours: "invalid",
    });
  });

  it("reads the hidden checkbox and cleans the contacts", () => {
    const result = parseShopForm(
      form({ ...VALID, is_hidden: "on", phone: "+998 (90) 123-45-67", telegram: "https://t.me/qadam_uz" }),
      PLACES,
      CATEGORY_IDS,
    );
    expect(result.ok && result.value).toMatchObject({ is_hidden: true, phone: "+998901234567", telegram: "qadam_uz" });
  });
});

describe("helpers", () => {
  it.each([
    ["Qadam Shoes", "qadam-shoes"],
    ["G'ijduvon Oshxonasi", "gijduvon-oshxonasi"],
    ["Café №1", "cafe-no1"],
    ["Мода", ""],
  ])("slugify(%s) = %s", (name, slug) => {
    expect(slugify(name)).toBe(slug);
  });

  it("keeps a phone only when it is 7 to 15 digits", () => {
    expect(normalizePhone("90 123 45 67")).toBe("901234567");
    expect(normalizePhone("call me")).toBeNull();
  });

  it("accepts @name, t.me links and plain names", () => {
    for (const v of ["@qadam_uz", "t.me/qadam_uz", "https://t.me/qadam_uz/", "qadam_uz"]) {
      expect(normalizeTelegram(v)).toBe("qadam_uz");
    }
    expect(normalizeTelegram("https://example.com/x")).toBeNull();
  });
});

describe("parseMallForm", () => {
  it("needs the Uzbek name; the rest is optional", () => {
    expect(parseMallForm(form({ name_uz: "" }))).toEqual({ ok: false, errors: { name_uz: "required" } });
    const result = parseMallForm(form({ name_uz: "Demo Mall", opens_at: "10:00", closes_at: "22:00" }));
    expect(result.ok && result.value).toMatchObject({ name_uz: "Demo Mall", opens_at: "10:00", closes_at: "22:00" });
  });
});
