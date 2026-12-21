import { webhookCallback } from "grammy";
import { createBot, type BotDeps } from "@/bot";
import { isTelegramRequest } from "@/bot/secret";
import { getCatalog } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase-server";

// POST /api/bot: Telegram sends every message here (webhook). Telegram adds the
// header X-Telegram-Bot-Api-Secret-Token with the value we gave setWebhook;
// we compare it first and answer 401 otherwise, so nobody else can call the bot.
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SITE_URL (see .env.example).
const deps: BotDeps = {
  site: (process.env.SITE_URL ?? "").replace(/\/+$/, ""),
  getCatalog,
  hasTenantData: async (telegramId) => {
    const { count, error } = await createAdminClient()
      .from("tenants")
      .select("id", { head: true, count: "exact" })
      .eq("telegram_id", telegramId);
    if (error) throw new Error("tenants read failed");
    return (count ?? 0) > 0;
  },
  deleteTenantData: async (telegramId) => {
    const { data, error } = await createAdminClient().from("tenants").delete().eq("telegram_id", telegramId).select("id");
    if (error) throw new Error("tenants delete failed");
    return data.length;
  },
};

let handler: ((request: Request) => Promise<Response>) | undefined;

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  // Without both values the bot is off: never accept updates unchecked.
  if (!token || !secret || secret.length < 16 || !deps.site) {
    return Response.json({ error: "bot not configured" }, { status: 503 });
  }
  if (!isTelegramRequest(request.headers.get("x-telegram-bot-api-secret-token"), secret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  handler ??= webhookCallback(createBot(token, deps), "std/http", { secretToken: secret });
  return handler(request);
}
