import { Bot, InlineKeyboard, type BotConfig, type Context } from "grammy";
import type { Catalog } from "@/lib/catalog";
import type { Locale } from "@/lib/format";
import {
  deleteAskReply, findPrompt, localeFromTelegram, mallReply, menu, privacyReply,
  searchReply, shopById, simple, type Reply,
} from "./replies";

// What the bot needs from the outside, so tests can swap it (no database, no Telegram).
export type BotDeps = {
  site: string; // https://example.com, no trailing slash
  getCatalog: () => Promise<Catalog>;
  // Deletes the tenant row(s) of this Telegram user (N17); returns how many were removed.
  deleteTenantData: (telegramId: number) => Promise<number>;
  // Whether this Telegram user has a tenant row (so /delete knows if there is anything to delete).
  hasTenantData: (telegramId: number) => Promise<boolean>;
};

function keyboard(reply: Reply): InlineKeyboard {
  const kb = new InlineKeyboard();
  reply.rows.forEach((row, i) => {
    if (i > 0) kb.row();
    for (const b of row) {
      if ("url" in b) kb.url(b.text, b.url);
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

  // The invite payload of /start (/start <code>) belongs to the tenant flow (Stage 2.6).
  bot.command("start", (ctx) => send(ctx, menu(langOf(ctx), deps.site)));
  bot.command("privacy", (ctx) => send(ctx, privacyReply(langOf(ctx))));
  bot.command("delete", async (ctx) => {
    const lang = langOf(ctx);
    if (!ctx.from) return;
    await send(ctx, (await deps.hasTenantData(ctx.from.id)) ? deleteAskReply(lang) : simple("deleteNothing", lang));
  });

  bot.on("callback_query:data", async (ctx) => {
    const [action, a, b] = ctx.callbackQuery.data.split(":");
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
    if (action === "del") {
      const lang = asLang(b);
      if (a === "yes") await deps.deleteTenantData(ctx.from.id);
      return send(ctx, simple(a === "yes" ? "deleted" : "deleteCancelled", lang));
    }
  });

  // Any other text is a shop name or section to look for (F21).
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
