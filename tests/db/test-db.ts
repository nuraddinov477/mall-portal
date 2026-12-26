import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite, type Transaction } from "@electric-sql/pglite";

const supabaseDir = fileURLToPath(new URL("../../supabase/", import.meta.url));

// What a new Supabase project already has before our migrations run:
// the API roles, and default grants that expose every new table to them.
// We copy that risky default on purpose, so the tests prove that our
// migrations close it again.
// The auth schema is a small stand-in for Supabase Auth: a users table and
// auth.uid() and auth.jwt(), which read the request's JWT claims the way
// Supabase's own functions do. mfa_factors has only the columns our functions read.
const SUPABASE_DEFAULTS = `
  create role anon nologin noinherit;
  create role authenticated nologin noinherit;
  create role service_role nologin noinherit bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(
      nullif(current_setting('request.jwt.claim.sub', true), ''),
      (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
    )::uuid
  $$;
  create function auth.jwt() returns jsonb language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true), '')::jsonb
  $$;
  create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users (id) on delete cascade, status text not null);
  grant usage on schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public
    grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public
    grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public
    grant all on functions to anon, authenticated, service_role;
`;

// A fresh in-memory Postgres with every migration from supabase/migrations
// applied in file-name order, exactly as `supabase db push` would.
export async function createTestDb(): Promise<PGlite> {
  const db = await PGlite.create();
  await db.exec(SUPABASE_DEFAULTS);

  const migrationsDir = join(supabaseDir, "migrations");
  const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(readFileSync(join(migrationsDir, file), "utf8"));
  }
  return db;
}

export type ApiRole = "anon" | "authenticated";

// Runs fn as an API role inside a transaction that is always rolled back,
// so a test can never leave changes behind for the next one.
export async function asRole<T>(
  db: PGlite,
  role: ApiRole,
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return asOwner(db, async (tx) => {
    await tx.exec(`set local role ${role}`);
    return fn(tx);
  });
}

// Runs fn as a signed-in user (role authenticated, JWT subject = userId),
// inside a transaction that is always rolled back.
export async function asUser<T>(
  db: PGlite,
  userId: string,
  fn: (tx: Transaction) => Promise<T>,
  aal: "aal1" | "aal2" = "aal1", // aal2 = signed in with the password and the 6-digit code
): Promise<T> {
  return asOwner(db, async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ sub: userId, role: "authenticated", aal }),
    ]);
    await tx.exec("set local role authenticated");
    return fn(tx);
  });
}

// Same, but as the table owner (postgres), who is not limited by RLS.
export async function asOwner<T>(
  db: PGlite,
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    const result = await fn(tx);
    await tx.rollback();
    return result;
  });
}
