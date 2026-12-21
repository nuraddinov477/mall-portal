import { createHash, timingSafeEqual } from "node:crypto";

// Vercel calls cron routes with "Authorization: Bearer <CRON_SECRET>"
// (https://vercel.com/docs/cron-jobs/manage-cron-jobs). Without the secret set,
// nobody may call the route. Hashing both sides gives equal lengths, so the
// comparison takes the same time whatever was sent.
export function isCronRequest(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < 16 || !authorization) return false;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`));
}
