// Tells Telegram where to send updates, and sets the bot's command list.
// Run once after the first deploy (and whenever SITE_URL changes):
//   node scripts/set-telegram-webhook.mjs
// Reads TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SITE_URL from .env.local.
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n").filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.split("=")[0], l.slice(l.indexOf("=") + 1).trim()]),
);
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret, SITE_URL: site } = env;
if (!token || !secret || !site) throw new Error("Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and SITE_URL in .env.local");

const call = async (method, body) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  console.log(method, json.ok ? "ok" : `FAILED: ${json.description}`);
};

await call("setWebhook", {
  url: `${site.replace(/\/+$/, "")}/api/bot`,
  secret_token: secret,
  allowed_updates: ["message", "callback_query"],
  drop_pending_updates: true,
});
await call("setMyCommands", {
  commands: [
    { command: "start", description: "Menyu / Меню" },
    { command: "privacy", description: "Maxfiylik / Конфиденциальность" },
    { command: "delete", description: "Ma'lumotni o'chirish / Удалить данные" },
  ],
});
