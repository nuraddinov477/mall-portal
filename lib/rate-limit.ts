import "server-only";
import { createAdminClient } from "@/lib/supabase-server";

// True while `key` has made at most `max` calls in the current window (N14).
// Counted in Postgres (public.rate_limit_hit), because serverless memory is not shared.
// If the counter itself fails we let the request through and log it: a broken counter
// must not lock the admin and the shopkeepers out. `ifBroken: false` refuses instead: a 6-digit
// code can be guessed, so nobody may try codes that are not counted.
export async function allow(key: string, windowSeconds: number, max: number, ifBroken = true): Promise<boolean> {
  try {
    const { data, error } = await createAdminClient().rpc("rate_limit_hit", {
      p_key: key.slice(0, 200), p_window_seconds: windowSeconds, p_max: max,
    });
    if (error) {
      console.error("rate limit failed", error.code);
      return ifBroken;
    }
    return data === true;
  } catch {
    console.error("rate limit unreachable");
    return ifBroken;
  }
}
