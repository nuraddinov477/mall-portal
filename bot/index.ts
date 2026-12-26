import { Bot, InlineKeyboard, type BotConfig, type Context } from "grammy";
import type { Catalog } from "@/lib/catalog";
import type { Locale } from "@/lib/format";
import type { OwnPromotion } from "@/lib/tenant-promotions";
import { INVITE_CODE, parsePromo, type PromoError } from "./promo";
import {
  cancelAskReply, consentReply, deleteAskReply, findPrompt, localeFromTelegram, mallReply, menu, myPromosReply, privacyReply,
  promoSentReply, searchReply, shopById, simple, type Reply,
} from "./replies";

// What the bot needs from the outside, so tests can swap it (no database, no Telegram).
export type BotDeps = {
  site: string; // https://example.com, no trailing slash
  getCatalog: () => Promise<Catalog>;
  // Deletes the tenant row(s) of this Telegram user (N17); returns how many were removed.
  deleteTenantData: (telegramId: number) => Promise<number>;
  // Whether this Telegram user has a tenant row (so /delete knows if there is anything to delete).
  hasTenantData: (telegramId: number) => Promise<boolean>;
  // Whether an invite code can still be used (known, not used, not expired). Changes nothing.
  inviteValid: (code: string) => Promise<boolean>;
  // Consent given: stores the Telegram ID and the consent time on the invited tenant row and
  // burns the code. False when the code is unknown, expired or used. Never called on "Rad etaman".
  acceptInvite: (code: string, telegramId: number) => Promise<boolean>;
  // The tenant (with consent) behind this Telegram user, or null.
  findTenant: (telegramId: number) => Promise<{ id: number; shopId: number } | null>;
  // Downloads a Telegram photo into storage; returns its path, or null if too big or failed.
  savePhoto: (fileId: string, fileSize: number | undefined) => Promise<string | null>;
  // Removes a photo saved by savePhoto that no promotion ended up using.
  deletePhoto: (path: string) => Promise<void>;
  // Whether this tenant may still have another promotion waiting. Asked BEFORE a photo is
  // stored, so a tenant who is over the limit cannot fill the storage with photos.
  canAddPromotion: (tenantId: number) => Promise<boolean>;
  // Saves a pending promotion; "limit" when the tenant already has too many waiting.
  createPromotion: (p: {
    tenantId: number; shopId: number; lang: Locale; terms: string; endsOn: string; imagePath: string | null;
  }) => Promise<"ok" | "limit">;
  // The shopkeeper's own waiting and approved promotions that have not ended (F35).
  ownPromotions: (tenantId: number) => Promise<OwnPromotion[]>;
  // Cancels one of them; false when it is not theirs or no longer open. The site drops it at once.
  cancelPromotion: (p: { tenantId: number; shopId: number; id: number }) => Promise<boolean>;
  allow: (telegramId: number) => Promise<boolean>; // rate limit (N14)
  today: () => string; // Tashkent date, "2026-12-21"
};

const PROMO_ERRORS: Record<PromoError, "promoHelp" | "promoDate" | "promoPast" | "promoFar" | "promoLong"> = {
  empty: "promoHelp", date: "promoDate", past: "promoPast", far: "promoFar", long: "promoLong",
};

function keyboard(reply: Reply): InlineKeyboard {
  const kb = new InlineKeyboard();
  reply.rows.forEach((row, i) => {
    if (i > 0) kb.row();
    for (const b of row) {
      if ("url" in b) kb.url(b.text, b.url);
      else if ("web" in b) kb.webApp(b.text, b.web);
      else kb.text(b.text, b.cb);
    }
  });
  return kb;
}

const asLang = (v: string | undefined): Locale => (v === "ru" ? "ru" : "uz");

export function createBot(token: string, deps: BotDeps, botInfo?: BotConfig<Context>["botInfo"]) {
  const bot = new Bot(token, botInfo ? { botInfo } : undefined);
  const send = (ctx: { reply: (t: string, o: object) => Promise<unknown> }, r: Reply) =>
    ctx.reply(r.text, { parse_mode: "HTML", reply_markup: keyboard(r), link_preview_options: { is_disabled: true } });
  const langOf = (ctx: { from?: { language_code?: string } }) => localeFromTelegram(ctx.from?.language_code);

  // N14: more than 30 updates a minute from one Telegram user are dropped silently.
  bot.use(async (ctx, next) => {
    if (ctx.from && !(await deps.allow(ctx.from.id))) return;
    await next();
  });

  // /start <code> is a shopkeeper invite: ask for consent first, save nothing yet. A used or
  // expired link says so at once, instead of asking for a consent that cannot be accepted.
  bot.command("start", async (ctx) => {
    const lang = langOf(ctx);
    if (!INVITE_CODE.test(ctx.match)) return send(ctx, menu(lang, deps.site));
    if (ctx.from && (await deps.findTenant(ctx.from.id))) return send(ctx, simple("alreadyTenant", lang));
    return send(ctx, (await deps.inviteValid(ctx.match)) ? consentReply(ctx.match, lang) : simple("inviteBad", lang));
  });

  // A failed clean-up must not hide the real answer to the shopkeeper.
  const dropPhoto = async (path: string | null) => {
    if (!path) return;
    try {
      await deps.deletePhoto(path);
    } catch {
      console.error("photo clean-up failed");
    }
  };

  // A promotion: text from "/promo ..." or a photo whose caption starts with "/promo" (F24).
  async function promo(
    ctx: Parameters<typeof send>[0] & { from?: { id: number; language_code?: string } },
    body: string,
    photo?: { fileId: string; size?: number },
  ) {
    const lang = langOf(ctx);
    if (!ctx.from) return;
    const tenant = await deps.findTenant(ctx.from.id);
    if (!tenant) return send(ctx, simple("notTenant", lang));
    const parsed = parsePromo(body, deps.today());
    if (typeof parsed === "string") return send(ctx, simple(PROMO_ERRORS[parsed], lang));
    let imagePath: string | null = null;
    if (photo) {
      if (!(await deps.canAddPromotion(tenant.id))) return send(ctx, simple("promoLimit", lang));
      imagePath = await deps.savePhoto(photo.fileId, photo.size);
      if (!imagePath) return send(ctx, simple("promoPhotoBad", lang));
    }
    let result: "ok" | "limit";
    try {
      result = await deps.createPromotion({ tenantId: tenant.id, shopId: tenant.shopId, lang, ...parsed, imagePath });
    } catch (error) {
      await dropPhoto(imagePath); // the promotion was not saved: do not leave its photo behind
      throw error;
    }
    if (result !== "ok") await dropPhoto(imagePath);
    return send(ctx, result === "ok" ? promoSentReply(lang) : simple("promoLimit", lang));
  }
  bot.command("promo", (ctx) => promo(ctx, ctx.match));
  bot.on("message:photo", (ctx) => {
    const caption = ctx.message.caption ?? "";
    if (!/^\/promo(@\w+)?(\s|$)/.test(caption)) return;
    const best = ctx.message.photo[ctx.message.photo.length - 1];
    return promo(ctx, caption.replace(/^\/promo(@\w+)?/, ""), { fileId: best.file_id, size: best.file_size });
  });

  // /mypromos and its buttons (F35). Every step asks again who is writing: a button of an old
  // message, or one made up, works only for the shopkeeper whose promotion it is.
  async function myPromos(ctx: Parameters<typeof send>[0] & { from?: { id: number } }, lang: Locale, action: string, id: number) {
    const tenant = ctx.from && (await deps.findTenant(ctx.from.id));
    if (!tenant) return send(ctx, simple("notTenant", lang));
    if (action === "no") return send(ctx, simple("cancelKept", lang));
    if (action === "yes") {
      const done = Number.isSafeInteger(id) && (await deps.cancelPromotion({ tenantId: tenant.id, shopId: tenant.shopId, id }));
      return send(ctx, simple(done ? "cancelDone" : "cancelGone", lang));
    }
    const list = await deps.ownPromotions(tenant.id);
    if (action === "list") return send(ctx, myPromosReply(list, lang));
    const promo = list.find((p) => p.id === id);
    return send(ctx, promo ? cancelAskReply(promo, lang) : simple("cancelGone", lang));
  }
  bot.command("mypromos", (ctx) => myPromos(ctx, langOf(ctx), "list", 0));

  bot.command("privacy", (ctx) => send(ctx, privacyReply(langOf(ctx))));
  bot.command("delete", async (ctx) => {
    const lang = langOf(ctx);
    if (!ctx.from) return;
    await send(ctx, (await deps.hasTenantData(ctx.from.id)) ? deleteAskReply(lang) : simple("deleteNothing", lang));
  });

  bot.on("callback_query:data", async (ctx) => {
    const [action, a, b, c] = ctx.callbackQuery.data.split(":");
    await ctx.answerCallbackQuery();
    if (action === "lang") return send(ctx, menu(asLang(a), deps.site));
    if (action === "find") return send(ctx, findPrompt(asLang(a)));
    if (action === "hours" || action === "addr" || action === "contact") {
      return send(ctx, mallReply(action, await deps.getCatalog(), asLang(a)));
    }
    if (action === "shop") {
      const lang = asLang(b);
      const reply = shopById(Number(a), await deps.getCatalog(), lang, deps.site);
      return send(ctx, reply ?? simple("error", lang));
    }
    if (action === "cons") {
      // cons:<y|n>:<code>:<lang>. "n" saves nothing at all: no database call.
      const lang = asLang(c);
      if (a !== "y") return send(ctx, simple("consentRefused", lang));
      if (!INVITE_CODE.test(b ?? "")) return send(ctx, simple("inviteBad", lang));
      const ok = await deps.acceptInvite(b, ctx.from.id);
      return send(ctx, simple(ok ? "consentOk" : "inviteBad", lang));
    }
    if (action === "mine") return myPromos(ctx, asLang(a), "list", 0);
    // pc:<ask|yes|no>:<promotion>:<lang>
    if (action === "pc") return myPromos(ctx, asLang(c), a, Number(b));
    if (action === "del") {
      const lang = asLang(b);
      if (a === "yes") await deps.deleteTenantData(ctx.from.id);
      return send(ctx, simple(a === "yes" ? "deleted" : "deleteCancelled", lang));
    }
  });

  // Any other text is a shop, a section, a product or a question about them (F21).
  bot.on("message:text", async (ctx) => {
    const query = ctx.message.text.slice(0, 100);
    return send(ctx, searchReply(query, await deps.getCatalog(), langOf(ctx), deps.site));
  });

  bot.catch(async (err) => {
    console.error("bot error", err.error instanceof Error ? err.error.message : "unknown");
    try {
      await send(err.ctx, simple("error", localeFromTelegram(err.ctx.from?.language_code)));
    } catch {
      // Telegram unreachable: nothing more to do; the update is dropped.
    }
  });

  return bot;
}
