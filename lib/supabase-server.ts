import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/supabase";

// A client that acts AS the signed-in staff member: it reads the session
// from the cookies, so every query goes through RLS with their user id.
// Use this for everything a staff member does in the panel.
export async function createUserClient() {
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // A Server Component cannot set cookies. proxy.ts refreshes the
          // session on every admin request, so this is safe to ignore.
        }
      },
    },
  });
}

// A client with the SECRET key. It skips RLS completely, so use it only for
// what Supabase allows nowhere else (creating a login, clearing an app flag),
// and only after the caller's role has been checked (lib/auth.ts).
export function createAdminClient() {
  const { url } = supabaseEnv();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("Missing SUPABASE_SECRET_KEY (see .env.example)");
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
