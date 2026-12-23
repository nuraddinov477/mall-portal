import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site-url";

// GET /robots.txt. It only asks search engines to stay out; the login protects the panel.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...routing.locales.map((l) => `/${l}/admin`), "/api/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
