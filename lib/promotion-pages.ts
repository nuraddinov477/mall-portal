import { revalidateTag } from "next/cache";
import { after } from "next/server";

const PAGES = ["", "/promotions"];

// For route handlers (the daily cron, the bot): throws away the saved promotions, then opens the
// pages that show them once. Next.js answers the first request after an expiry with the old page
// and renders the new one in the background, so that first old answer goes to us, not to a visitor.
// In after(): the expiry takes effect only once the response is sent.
export function refreshPromotionPages(origin: string, more: string[] = []) {
  revalidateTag("promotions", { expire: 0 });
  const paths = ["/uz", "/ru"].flatMap((locale) => [...PAGES, ...more].map((path) => `${locale}${path}`));
  after(() => Promise.all(paths.map((path) => fetch(origin + path, { cache: "no-store" }).catch(() => null))));
}
