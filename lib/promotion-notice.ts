import "server-only";
import { noticeReply, type Notice, telegramKeyboard } from "@/bot/replies";
import { tashkentToday } from "@/lib/promotions";
import { createAdminClient } from "@/lib/supabase-server";

const TIMEOUT = 5000; // ms

type Row = {
  terms_uz: string | null; terms_ru: string | null; source_lang: "uz" | "ru"; ends_on: string; reject_reason: string | null;
  tenants: { telegram_id: number | null } | null;
};

// Tells the shopkeeper what staff decided about their promotion (F25). Called in after(), when the
// decision is saved and the panel has answered, and it never throws: with Telegram down, the bot
// blocked or no token, the decision stands and only the message is missing.
// The secret key is needed because a content manager may not read who the shopkeepers are.
export async function notifyShopkeeper(promotionId: number, notice: Notice): Promise<"sent" | "nobody" | "failed"> {
  try {
    const { data, error } = await createAdminClient().from("promotions")
      .select("terms_uz, terms_ru, source_lang, ends_on, reject_reason, tenants(telegram_id)")
      .eq("id", promotionId).maybeSingle<Row>();
    if (error) throw new Error("promotion read failed");
    const chat = data?.tenants?.telegram_id;
    if (!data || !chat) return "nobody"; // the whole mall's promotion, or the shopkeeper has left
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const site = (process.env.SITE_URL ?? "").replace(/\/+$/, "");
    if (!token || !site) throw new Error("bot not configured");

    const lang = data.source_lang;
    const reply = noticeReply(notice, {
      terms: (lang === "ru" ? data.terms_ru : data.terms_uz) ?? "", endsOn: data.ends_on, reason: data.reject_reason,
    }, lang, site, tashkentToday(new Date()));
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chat, text: reply.text, parse_mode: "HTML",
        link_preview_options: { is_disabled: true }, reply_markup: telegramKeyboard(reply),
      }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!response.ok) throw new Error(`Telegram answered ${response.status}`);
    return "sent";
  } catch (error) {
    // Only our own words: an error of fetch could carry the address, and the token with it.
    const known = error instanceof Error && /^(promotion read failed|bot not configured|Telegram answered \d+)$/.test(error.message);
    console.error("promotion notice failed:", known ? (error as Error).message : "no connection");
    return "failed";
  }
}
