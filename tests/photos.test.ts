// Tests for lib/photos.ts: a demo shop or a section must never show a broken picture.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BANNER, homeBanner, largeShopPhoto, promotionPhoto, sectionArch, sectionPhoto, shopArch, shopPhoto } from "@/lib/photos";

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
    for (const slug of ["erkaklar", "ayollar", "bolalar", "oyoq-kiyim", "kosmetika", "boshqalar"]) expect([sectionPhoto(slug)!, sectionArch(slug).phone, sectionArch(slug).wide].every(inPublic), slug).toBe(true);
    expect([...[homeBanner(null), ...BANNER].flatMap((b) => [b.phone, b.wide])].filter((f) => !inPublic(f))).toEqual([]);
    expect(sectionPhoto("yangi")).toBeNull();
    expect(sectionArch("yangi")).toEqual(homeBanner(null));
  });
  it("the arch of a shop is never empty: its photo, else its section's, else the logo", () => {
    expect(shopArch("/shops/qadam.svg", ["oyoq-kiyim"])).toEqual({ phone: "/shops/qadam.webp", wide: "/shops/large/qadam.webp" });
    expect(shopArch(null, ["yangi", "oyoq-kiyim"])).toEqual(sectionArch("oyoq-kiyim"));
    expect(shopArch(null, ["yangi"])).toBeNull();
  });
  it("a promotion shows its own picture, else the shop's photo, else the banner", () => {
    const own = "https://example.supabase.co/storage/v1/object/public/promotions/a.jpg";
    expect(promotionPhoto(own, "/shops/qadam.svg")).toBe(own);
    expect(promotionPhoto("/demo/promo-1.svg", "/shops/qadam.svg")).toBe("/shops/qadam.webp");
    expect(promotionPhoto(null, "/shops/qadam.svg", true)).toBe("/shops/large/qadam.webp");
    expect(promotionPhoto(null, null)).toBe("/banner/inside-phone.webp");
    expect(promotionPhoto(null, own, true)).toBe(own);
  });
  it("a photo uploaded in the panel: the small file in lists, the large one on big cards and computers", () => {
    const base = "https://example.supabase.co/storage/v1/object/public/promotions/catalog/0b6f3c1e-5a53-4a51-9d0e-0a5b6f1f2c3d";
    expect(shopPhoto(`${base}-large.jpg`)).toBe(`${base}-small.jpg`);
    expect(largeShopPhoto(`${base}-large.jpg`)).toBe(`${base}-large.jpg`);
    expect(homeBanner(`${base}-large.jpg`)).toEqual({ phone: `${base}-small.jpg`, wide: `${base}-large.jpg` });
    expect(homeBanner(null).wide).toBe("/banner/gate-wide.webp");
  });
});
