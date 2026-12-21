import { createHash, timingSafeEqual } from "node:crypto";

// Telegram sends our webhook secret in X-Telegram-Bot-Api-Secret-Token on every
// update. We check it BEFORE starting the bot, so a stranger's request costs us
// nothing (no call to Telegram, no database). Hashing both sides gives equal
// lengths, so the comparison takes the same time whatever was sent.
export function isTelegramRequest(header: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < 16 || !header) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(header), digest(secret));
}
