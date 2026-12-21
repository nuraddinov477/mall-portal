// Makes the first superadmin (Stage 2.2). Run once, after creating your own
// login in the Supabase dashboard (Authentication -> Users -> Add user):
//
//   node --env-file=.env.local scripts/grant-superadmin.mjs
//
// It reads SUPERADMIN_EMAIL and SUPABASE_SECRET_KEY from .env.local, so the
// email never goes into the chat, the prompt log or git. Running it again
// changes nothing (upsert).
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
if (!url || !secret || !email) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY or SUPERADMIN_EMAIL in .env.local");
  process.exit(1);
}

const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
if (error) {
  console.error("Could not list users:", error.message);
  process.exit(1);
}
const user = data.users.find((u) => u.email?.toLowerCase() === email);
if (!user) {
  console.error("No login with SUPERADMIN_EMAIL yet. Create it in the Supabase dashboard first.");
  process.exit(1);
}

// The secret key skips RLS, which is why this runs only from your computer.
const { error: upsertError } = await admin
  .from("staff")
  .upsert({ user_id: user.id, role: "superadmin", is_active: true }, { onConflict: "user_id" });
if (upsertError) {
  console.error("Could not save the staff row:", upsertError.message);
  process.exit(1);
}
console.log(`Superadmin is set for user ${user.id}.`);
