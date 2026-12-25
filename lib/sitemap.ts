import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import type { Catalog } from "@/lib/catalog";

// Every page a visitor can open, in both languages (N10). A list of what goes in, not of
// what stays out: a new admin page can never get here by accident.
export function sitemapEntries(site: string, { shops, categories }: Pick<Catalog, "shops" | "categories">): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/shops",
    "/map",
    "/promotions",
    "/privacy",
    ...categories.flatMap((c) => [`/sections/${c.slug}`, `/sections/${c.slug}/map`]),
    ...shops.map((s) => `/shops/${s.slug}`),
  ];
  return paths.flatMap((path) => {
    // Tells search engines that these are one page in two languages.
    const languages = Object.fromEntries(routing.locales.map((l) => [l, `${site}/${l}${path}`]));
    return routing.locales.map((l) => ({ url: languages[l], alternates: { languages } }));
  });
}
