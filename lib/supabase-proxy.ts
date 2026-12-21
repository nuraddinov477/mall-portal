import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { supabaseEnv } from "@/lib/supabase";

// Called from proxy.ts for admin pages only. getClaims() checks the access
// token and, when it has expired, uses the refresh token to get a new one;
// the new cookies go on the response, with headers that stop any CDN from
// caching it (one user's session must never be served to another).
// Returns whether someone is signed in. That is only a first filter: pages
// still check the staff role through lib/auth.ts.
export async function refreshAdminSession(request: NextRequest, response: NextResponse): Promise<boolean> {
  const { url, key } = supabaseEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value, options } of cookiesToSet) {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  return Boolean(data?.claims?.sub);
}
