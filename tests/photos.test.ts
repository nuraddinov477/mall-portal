// Tests for lib/photos.ts: a demo shop or a section must never show a broken picture.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BANNER, BUILDING, largeShopPhoto, promotionPhoto, sectionPhoto, shopPhoto } from "@/lib/photos";

const inPublic = (path: string) => existsSync(new URL(`../public${path}`, import.meta.url));
const seed = readFileSync(new URL("../supabase/seed.sql", import.meta.url), "utf8");

describe("photos", () => {
  it("every demo shop's old drawing leads to a photo that exists", () => {
    const slugs = [...seed.matchAll(/^ {2}\('([a-z-]+)', '[^']+', '[^']+',\n {3}array/gm)].map((m) => m[1]);
    expect(slugs).toHaveLength(12);
    for (const slug of slugs) {
      expect(inPublic(shopPhoto(`/shops/${slug}.svg`)!), slug).toBe(true);
      expect(inPublic(largeShopPhoto(`/shops/${slug}.svg`)!), slug).toBe(true);
    }
  });
  it("leaves a shop's own picture and an empty one alone", () => {
    const own = "https://example.supabase.co/storage/v1/object/public/shops/a.svg";
    expect(shopPhoto(own)).toBe(own);
    expect(shopPhoto("/shops/qadam.webp")).toBe("/shops/qadam.webp");
    expect(shopPhoto(null)).toBeNull();
  });
  it("the 6 sections and the banner have files; an unknown section has no photo", () => {
    for (const slug of ["erkaklar", "ayollar", "bolalar", "oyoq-kiyim", "kosmetika", "boshqalar"]) expect(inPublic(sectionPhoto(slug)!), slug).toBe(true);
    expect([...BANNER.flatMap((b) => [b.phone, b.wide]), BUILDING.src].filter((f) => !inPublic(f))).toEqual([]);
    expect(sectionPhoto("yangi")).toBeNull();
  });
  it("a promotion shows its own picture, else the shop's photo, else the banner", () => {
    const own = "https://example.supabase.co/storage/v1/object/public/promotions/a.jpg";
    expect(promotionPhoto(own, "/shops/qadam.svg")).toBe(own);
    expect(promotionPhoto("/demo/promo-1.svg", "/shops/qadam.svg")).toBe("/shops/qadam.webp");
    expect(promotionPhoto(null, "/shops/qadam.svg", true)).toBe("/shops/large/qadam.webp");
    expect(promotionPhoto(null, null)).toBe("/banner/inside-phone.webp");
    expect(promotionPhoto(null, own, true)).toBe(own);
  });
});
