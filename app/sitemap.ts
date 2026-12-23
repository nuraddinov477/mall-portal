import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getCatalog } from "@/lib/catalog";
import { siteUrl } from "@/lib/site-url";
import { sitemapEntries } from "@/lib/sitemap";

// GET /sitemap.xml. Refreshed with the catalog, so a shop saved in the panel gets in.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return sitemapEntries(siteUrl(), await getCatalog());
}
