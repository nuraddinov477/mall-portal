import type { Metadata } from "next";
import { BRAND } from "@/components/Logo";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site-url";

// What a shared link shows (Telegram, WhatsApp...) and what search engines read (N10).
// The shops are invented, so every title, description and picture says "demo".
export const SITE_NAME = `${BRAND} (demo)`;

// Where the pictures of shared links are opened from: a preview has its own, not yet on the live site.
export function shareBase(): string {
  const preview = process.env.VERCEL_ENV === "preview" && (process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL);
  return preview ? `https://${preview}` : siteUrl();
}

const LOCALE = { uz: "uz_UZ", ru: "ru_RU" } as Record<string, string>;
export const openGraphBase = (locale: string) => ({ type: "website" as const, siteName: SITE_NAME, locale: LOCALE[locale] });

// path: the address without the language, "" for the home page. The picture comes from the
// opengraph-image file next to the page, so it is not named here.
export function shareMetadata({ locale, path, title, description }: { locale: string; path: string; title: string; description: string }): Metadata {
  const url = `${siteUrl()}/${locale}${path}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: Object.fromEntries(routing.locales.map((l) => [l, `${siteUrl()}/${l}${path}`])) },
    openGraph: { ...openGraphBase(locale), url, title, description },
  };
}

// Texts of a shop go into one description; empty ones are left out and each ends with a full stop.
export const sentences = (parts: (string | null | undefined)[]) =>
  parts.map((p) => p?.trim()).filter(Boolean).map((p) => (/[.!?…]$/.test(p!) ? p : `${p}.`)).join(" ");

type Crumb = { name: string; path: string };

// Structured data (schema.org). Only WebSite, WebPage and BreadcrumbList: Store, LocalBusiness,
// ShoppingCenter or Offer would tell Google that invented shops and phone numbers are real.
export function structuredData({ locale, path, title, description, crumbs }: {
  locale: string; path: string; title: string; description: string; crumbs?: Crumb[];
}) {
  const address = (p: string) => `${siteUrl()}/${locale}${p}`;
  const site = { "@type": "WebSite", "@id": `${siteUrl()}/#website`, name: SITE_NAME, url: siteUrl() };
  const page = { "@type": "WebPage", "@id": address(path), url: address(path), name: title, description, inLanguage: locale, isPartOf: { "@id": site["@id"] } };
  const list = crumbs && {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: address(c.path) })),
  };
  return { "@context": "https://schema.org", "@graph": [site, page, ...(list ? [list] : [])] };
}

// "<" is written as a code, so a text from the database cannot close the script tag.
export const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
