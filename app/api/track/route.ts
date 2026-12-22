import { createHmac } from "node:crypto";
import { allow } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase-server";
import { parseTrackEvent } from "@/lib/track";

// POST /api/track: adds 1 to an anonymous daily counter (F31, F32). Body: {"metric","key"}.
// The browser ignores the answer, so a failure here never disturbs a visitor.
// Many people share one address (the mall's Wi-Fi, mobile operators), so the limit is wide:
// it stops a script from inflating the numbers, not a crowd.
const PER_MINUTE = 300;

// Only the live site counts: local runs and previews use the same database.
// TRACK_ANYWHERE=1 turns counting on elsewhere, for a deliberate check.
const counting = () => process.env.VERCEL_ENV === "production" || process.env.TRACK_ANYWHERE === "1";

// The address itself is never stored (N16): only a keyed hash that changes every day.
function addressHash(request: Request): string {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(`${day} ${ip}`).digest("hex").slice(0, 32);
}

export async function POST(request: Request) {
  // Browsers say where a request comes from; other websites may not count on our behalf.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 300) return new Response(null, { status: 400 });

  const event = parseTrackEvent(await request.text());
  if (!event) return new Response(null, { status: 400 });
  if (!counting()) return new Response(null, { status: 204 });
  if (!(await allow(`track:${addressHash(request)}`, 60, PER_MINUTE))) return new Response(null, { status: 429 });

  const { data, error } = await createAdminClient().rpc("track_event", { p_metric: event.metric, p_key: event.key });
  if (error) {
    console.error("track failed", error.code);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: data === true ? 204 : 400 });
}
