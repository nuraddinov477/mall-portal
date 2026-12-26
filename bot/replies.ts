import type { Catalog, Shop } from "@/lib/catalog";
import { formatHours, formatPhone, pick, type Locale } from "@/lib/format";
import { buildIndex, searchSentence } from "@/lib/search";
import type { OwnPromotion } from "@/lib/tenant-promotions";
import { texts } from "./texts";

// What a reply is: HTML text plus optional inline buttons. Plain data, so tests
// can check replies without Telegram. Buttons are either a link (url) or a
// callback (cb, at most 64 bytes); every callback carries the language.
export type Button = { text: string; url: string } | { text: string; cb: string } | { text: string; web: string };
export type Reply = { text: string; rows: Button[][] };

const MAX_LISTED = 5;

// The buttons in the form Telegram's API takes, for a message sent without the bot library.
export const telegramKeyboard = (reply: Reply) => ({
  inline_keyboard: reply.rows.map((row) => row.map((b) =>
    "url" in b ? { text: b.text, url: b.url } : "web" in b ? { text: b.text, web_app: { url: b.web } } : { text: b.text, callback_data: b.cb })),
});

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

// A typed name or a whole sentence (F21): nothing found (with shops to choose from when a name, product or section is misspelled, F11), one shop (its card), or a short list to choose from.
export function searchReply(query: string, catalog: Catalog, lang: Locale, site: string): Reply {
  const t = texts[lang];
  const index = buildIndex(catalog.shops, catalog.categories);
  const { hits, guesses } = searchSentence(index, query);
  if (hits.length === 0) {
    const similar = guesses.map((s) => [{ text: s.name, cb: `shop:${s.id}:${lang}` }]);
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
  | "promoLimit" | "cancelDone" | "cancelKept" | "cancelGone";

export const simple = (key: SimpleKey, lang: Locale): Reply => ({
  text: texts[lang][key],
  rows: [],
});

const withDots = (iso: string) => iso.split("-").reverse().join("."); // 31.12.2026
const fill = (text: string, endsOn: string) => text.replace("{date}", withDots(endsOn));
// By whole characters: half an emoji would make Telegram refuse the message.
const cut = (text: string, length: number) => {
  const signs = [...text];
  return signs.length > length ? `${signs.slice(0, length - 1).join("").trimEnd()}…` : text;
};
const quote = (terms: string) => `«${esc(cut(terms, 300))}»`;

export const promoSentReply = (lang: Locale): Reply => ({
  text: texts[lang].promoSent, rows: [[{ text: texts[lang].btnMyPromos, cb: `mine:${lang}` }]],
});

export type Notice = "approved" | "rejected" | "stopped" | "restored";

// What staff decided about a promotion, for the shopkeeper who sent it (F25), in the language it was sent in.
export function noticeReply(
  notice: Notice, promo: { terms: string; endsOn: string; reason: string | null }, lang: Locale, site: string, today: string,
): Reply {
  const t = texts[lang];
  const mine = { text: t.btnMyPromos, cb: `mine:${lang}` };
  if (notice === "rejected") {
    const reason = promo.reason ? `${t.reason}: ${esc(promo.reason)}\n` : "";
    return { text: `${t.noticeRejected}\n${quote(promo.terms)}\n\n${reason}${t.noticeResend}`, rows: [] };
  }
  if (notice === "stopped") return { text: `${t.noticeStopped}\n${quote(promo.terms)}`, rows: [] };
  if (promo.endsOn < today) return { text: `${fill(t.noticeEnded, promo.endsOn)}\n${quote(promo.terms)}`, rows: [] };
  return {
    text: `${fill(notice === "approved" ? t.noticeApproved : t.noticeRestored, promo.endsOn)}\n${quote(promo.terms)}`,
    rows: [[{ text: t.btnSeeOnSite, url: `${site}/${lang}/promotions` }], [mine]],
  };
}

const promoState = (p: OwnPromotion, lang: Locale) =>
  `${texts[lang][p.status === "pending" ? "waiting" : "onSite"]}, ${fill(texts[lang].until, p.endsOn)}`;

// The shopkeeper's open promotions, each with a button to cancel it (F35).
export function myPromosReply(list: OwnPromotion[], lang: Locale): Reply {
  const t = texts[lang];
  if (list.length === 0) return { text: t.myPromosNone, rows: [] };
  const lines = list.map((p, i) => `${i + 1}. ${esc(cut(p.terms.replace(/\s+/g, " "), 80))}\n    ${promoState(p, lang)}`);
  return {
    text: `${t.myPromos}\n\n${lines.join("\n")}`,
    rows: list.map((p, i) => [{ text: `❌ ${i + 1}. ${cut(p.terms.replace(/\s+/g, " "), 30)}`, cb: `pc:ask:${p.id}:${lang}` }]),
  };
}

export function cancelAskReply(p: OwnPromotion, lang: Locale): Reply {
  const t = texts[lang];
  return {
    text: `${t.cancelAsk}\n\n${quote(p.terms)}\n${promoState(p, lang)}`,
    rows: [[{ text: t.cancelYes, cb: `pc:yes:${p.id}:${lang}` }, { text: t.cancelNo, cb: `pc:no:${p.id}:${lang}` }]],
  };
}
