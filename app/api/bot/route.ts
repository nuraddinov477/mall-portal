import { webhookCallback } from "grammy";
import { createBot, type BotDeps } from "@/bot";
import { isTelegramRequest } from "@/bot/secret";
import { getCatalog } from "@/lib/catalog";
import { createHash, randomUUID } from "node:crypto";
import { refreshPromotionPages } from "@/lib/promotion-pages";
import { tashkentToday } from "@/lib/promotions";
import { allow } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase-server";
import { cancelOwnPromotion, ownPromotions } from "@/lib/tenant-promotions";

// POST /api/bot: Telegram sends every message here (webhook). Telegram adds the
// header X-Telegram-Bot-Api-Secret-Token with the value we gave setWebhook;
// we compare it first and answer 401 otherwise, so nobody else can call the bot.
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SITE_URL (see .env.example).
const MAX_PHOTO = 5 * 1024 * 1024; // 5 MB
const MAX_PENDING = 5; // waiting promotions per shopkeeper (anti-spam until 2.8)
const PHOTO_NAME = /^[0-9a-f-]{36}\.jpg$/; // what savePhoto names its files
const pendingCount = async (tenantId: number): Promise<number> => {
  const { count, error } = await createAdminClient()
    .from("promotions").select("id", { head: true, count: "exact" }).eq("tenant_id", tenantId).eq("status", "pending");
  if (error) throw new Error("promotions read failed");
  return count ?? 0;
};
const inviteHash = (code: string) => createHash("sha256").update(code).digest("hex");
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
  allow: (telegramId) => allow(`bot:${telegramId}`, 60, 30),
  today: () => tashkentToday(new Date()),
  // The same conditions as in acceptInvite, which checks them again when the consent is given.
  inviteValid: async (code) => {
    const { count, error } = await createAdminClient()
      .from("tenants")
      .select("id", { head: true, count: "exact" })
      .eq("invite_code_hash", inviteHash(code))
      .is("telegram_id", null)
      .gt("invite_expires_at", new Date().toISOString());
    if (error) throw new Error("tenants read failed");
    return (count ?? 0) > 0;
  },
  acceptInvite: async (code, telegramId) => {
    const { data, error } = await createAdminClient()
      .from("tenants")
      .update({ telegram_id: telegramId, consent_at: new Date().toISOString(), invite_code_hash: null, invite_expires_at: null })
      .eq("invite_code_hash", inviteHash(code))
      .is("telegram_id", null)
      .gt("invite_expires_at", new Date().toISOString())
      .select("id");
    if (error?.code === "23505") return false; // this Telegram user is already a tenant
    if (error) throw new Error("tenants update failed");
    return data.length > 0;
  },
  findTenant: async (telegramId) => {
    const { data, error } = await createAdminClient()
      .from("tenants")
      .select("id, shop_id")
      .eq("telegram_id", telegramId)
      .not("consent_at", "is", null)
      .maybeSingle();
    if (error) throw new Error("tenants read failed");
    return data ? { id: data.id, shopId: data.shop_id } : null;
  },
  savePhoto: async (fileId, fileSize) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token || (fileSize ?? 0) > MAX_PHOTO) return null;
    const info = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`);
    const path = ((await info.json()) as { result?: { file_path?: string } }).result?.file_path;
    if (!path) return null;
    const file = await fetch(`https://api.telegram.org/file/bot${token}/${path}`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!file.ok || bytes.length === 0 || bytes.length > MAX_PHOTO) return null;
    const name = `${randomUUID()}.jpg`;
    const bucket = createAdminClient().storage.from("promotions");
    const { error } = await bucket.upload(name, bytes, { contentType: "image/jpeg" });
    // The site shows image_path as is (like shop pictures), so keep the full public address.
    return error ? null : bucket.getPublicUrl(name).data.publicUrl;
  },
  deletePhoto: async (path) => {
    // Only a file we named ourselves is ever removed, whatever string arrives here.
    const name = path.slice(path.lastIndexOf("/") + 1);
    if (!PHOTO_NAME.test(name)) return;
    await createAdminClient().storage.from("promotions").remove([name]);
  },
  canAddPromotion: async (tenantId) => (await pendingCount(tenantId)) < MAX_PENDING,
  createPromotion: async ({ tenantId, shopId, lang, terms, endsOn, imagePath }) => {
    if ((await pendingCount(tenantId)) >= MAX_PENDING) return "limit";
    const { error } = await createAdminClient().from("promotions").insert({
      shop_id: shopId, tenant_id: tenantId, image_path: imagePath, source_lang: lang,
      [lang === "ru" ? "terms_ru" : "terms_uz"]: terms, starts_on: tashkentToday(new Date()), ends_on: endsOn,
    });
    if (error) throw new Error("promotions insert failed");
    return "ok";
  },
  ownPromotions: (tenantId) => ownPromotions(createAdminClient(), tenantId, tashkentToday(new Date())),
  cancelPromotion: async ({ tenantId, shopId, id }) => {
    if (!(await cancelOwnPromotion(createAdminClient(), tenantId, id))) return false;
    const shop = (await getCatalog()).shops.find((s) => s.id === shopId);
    refreshPromotionPages(deps.site, shop ? [`/shops/${shop.slug}`] : []);
    return true;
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
