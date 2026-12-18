import { createClient } from "@supabase/supabase-js";

// Read-only client for public data. It uses the publishable key, so
// Row Level Security decides what it can see. Server code only for now.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see .env.example)",
    );
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
