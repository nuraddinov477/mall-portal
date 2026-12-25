// The sitemap lists visitor pages only, in both languages (N10); robots.txt keeps
// search engines out of the panel.
import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import type { Category, Shop } from "@/lib/catalog";
import { siteUrl } from "@/lib/site-url";
import { sitemapEntries } from "@/lib/sitemap";

afterEach(() => vi.unstubAllEnvs());

const entries = sitemapEntries("https://mall.example", {
  shops: [{ slug: "qadam" }] as Shop[],
  categories: [{ slug: "oyoq-kiyim" }] as Category[],
});
const urls = entries.map((e) => e.url);

describe("sitemap", () => {
  it("has every visitor page in Uzbek and Russian, once", () => {
    const pages = ["", "/shops", "/map", "/promotions", "/privacy", "/sections/oyoq-kiyim", "/sections/oyoq-kiyim/map", "/shops/qadam"];
    expect(urls.sort()).toEqual(pages.flatMap((p) => [`https://mall.example/uz${p}`, `https://mall.example/ru${p}`]).sort());
  });

  it("has no admin or API page", () => {
    expect(urls.filter((u) => /\/(admin|api)(\/|$)/.test(u))).toEqual([]);
  });

  it("links each page to both languages", () => {
    const shop = entries.find((e) => e.url.endsWith("/ru/shops/qadam"));
    expect(shop?.alternates?.languages).toEqual({ uz: "https://mall.example/uz/shops/qadam", ru: "https://mall.example/ru/shops/qadam" });
  });
});

describe("robots.txt", () => {
  it("closes the panel in both languages and names the sitemap", () => {
    vi.stubEnv("SITE_URL", "https://mall.example/");
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/uz/admin", "/ru/admin", "/api/"] },
      sitemap: "https://mall.example/sitemap.xml",
    });
  });

  it("a preview uses the production address from Vercel", () => {
    vi.stubEnv("SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "mall.example");
    expect(siteUrl()).toBe("https://mall.example");
  });
});
