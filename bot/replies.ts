import type { Catalog, Shop } from "@/lib/catalog";
import { formatHours, formatPhone, pick, type Locale } from "@/lib/format";
import { buildIndex, searchShops, similarShops } from "@/lib/search";
import { texts } from "./texts";

// What a reply is: HTML text plus optional inline buttons. Plain data, so tests
// can check replies without Telegram. Buttons are either a link (url) or a
// callback (cb, at most 64 bytes); every callback carries the language.
export type Button = { text: string; url: string } | { text: string; cb: string } | { text: string; web: string };
export type Reply = { text: string; rows: Button[][] };

const MAX_LISTED = 5;

// Telegram language code -> our two languages. Anything but Russian is Uzbek.
export function localeFromTelegram(code: string | undefined): Locale {
  return code?.toLowerCase().startsWith("ru") ? "ru" : "uz";
}

// Shop and mall names come from the database and go into HTML text.
export function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function menu(lang: Locale, site: string): Reply {
  const t = texts[lang];
  return {
    text: t.welcome,
    rows: [
      [{ text: t.btnFind, cb: `find:${lang}` }],
      [
        { text: t.btnMap, url: `${site}/${lang}/map` },
        { text: t.btnPromotions, url: `${site}/${lang}/promotions` },
      ],
      [{ text: t.btnSections, url: `${site}/${lang}` }, { text: t.btnWebApp, web: `${site}/${lang}` }],
      [
        { text: t.btnHours, cb: `hours:${lang}` },
        { text: t.btnAddress, cb: `addr:${lang}` },
        { text: t.btnContact, cb: `contact:${lang}` },
      ],
      [{ text: t.btnLanguage, cb: `lang:${lang === "uz" ? "ru" : "uz"}` }],
    ],
  };
}

export function findPrompt(lang: Locale): Reply {
  return { text: texts[lang].findPrompt, rows: [] };
}

export function shopReply(shop: Shop, catalog: Catalog, lang: Locale, site: string): Reply {
  const t = texts[lang];
  const floor = catalog.floors.find((f) => f.id === shop.floor_id);
  const lines = [`<b>${esc(shop.name)}</b>`];
  if (floor) lines.push(`${t.floor}: ${esc(pick(lang, floor.name_uz, floor.name_ru))}`);
  const where = pick(lang, shop.location_uz, shop.location_ru);
  if (where) lines.push(`${t.where}: ${esc(where)}`);
  const hours = formatHours(shop.opens_at, shop.closes_at);
  if (hours) lines.push(`${t.hours}: ${hours}`);
  if (shop.phone) lines.push(`${t.phone}: ${esc(formatPhone(shop.phone))}`);
  return { text: lines.join("\n"), rows: [[{ text: t.openOnMap, url: `${site}/${lang}/shops/${shop.slug}` }]] };
}

// A typed name (F21): nothing found (with shops to choose from when a name, product or section is misspelled, F11), one shop (its card), or a short list to choose from.
export function searchReply(query: string, catalog: Catalog, lang: Locale, site: string): Reply {
  const t = texts[lang];
  const index = buildIndex(catalog.shops, catalog.categories);
  const hits = searchShops(index, query);
  if (hits.length === 0) {
    const similar = similarShops(index, query).map((s) => [{ text: s.name, cb: `shop:${s.id}:${lang}` }]);
    return { text: similar.length > 0 ? t.similarFound : t.notFound, rows: [...similar, [{ text: t.btnSections, url: `${site}/${lang}` }]] };
  }
  if (hits.length === 1) return shopReply(hits[0], catalog, lang, site);
  return {
    text: t.manyFound,
    rows: hits.slice(0, MAX_LISTED).map((s) => [{ text: s.name, cb: `shop:${s.id}:${lang}` }]),
  };
}

export function shopById(id: number, catalog: Catalog, lang: Locale, site: string): Reply | null {
  const shop = catalog.shops.find((s) => s.id === id);
  return shop ? shopReply(shop, catalog, lang, site) : null;
}

export function mallReply(kind: "hours" | "addr" | "contact", catalog: Catalog, lang: Locale): Reply {
  const t = texts[lang];
  const mall = catalog.mall;
  const name = mall ? pick(lang, mall.name_uz, mall.name_ru) : null;
  const lines: string[] = [];
  if (kind === "hours") {
    const hours = mall && formatHours(mall.opens_at, mall.closes_at);
    if (hours) lines.push(`${t.mallHours}: ${hours}`);
  } else if (kind === "addr") {
    const address = mall && pick(lang, mall.address_uz, mall.address_ru);
    if (address) lines.push(`${t.mallAddress}: ${esc(address)}`);
  } else if (mall) {
    if (mall.phone) lines.push(`${t.mallPhone}: ${esc(formatPhone(mall.phone))}`);
    if (mall.telegram) lines.push(`${t.mallTelegram}: @${esc(mall.telegram.replace(/^@/, ""))}`);
  }
  if (lines.length === 0) return { text: t.unknown, rows: [] };
  return { text: (name ? `<b>${esc(name)}</b>\n` : "") + lines.join("\n"), rows: [] };
}

export function privacyReply(lang: Locale): Reply {
  return { text: esc(texts[lang].privacy), rows: [] };
}

export function deleteAskReply(lang: Locale): Reply {
  const t = texts[lang];
  return { text: t.deleteAsk, rows: [[{ text: t.deleteYes, cb: `del:yes:${lang}` }, { text: t.deleteNo, cb: `del:no:${lang}` }]] };
}

// Consent screen for an invite link. The code rides in the button (callback data max 64 bytes).
export function consentReply(code: string, lang: Locale): Reply {
  const t = texts[lang];
  return {
    text: esc(t.consentAsk),
    rows: [[{ text: t.consentYes, cb: `cons:y:${code}:${lang}` }, { text: t.consentNo, cb: `cons:n:${code}:${lang}` }]],
  };
}

export type SimpleKey =
  | "deleteNothing" | "deleted" | "deleteCancelled" | "error" | "consentOk" | "consentRefused" | "inviteBad" | "alreadyTenant"
  | "notTenant" | "promoHelp" | "promoDate" | "promoPast" | "promoFar" | "promoLong" | "promoPhotoBad"
  | "promoLimit" | "promoSent";

export const simple = (key: SimpleKey, lang: Locale): Reply => ({
  text: texts[lang][key],
  rows: [],
});
