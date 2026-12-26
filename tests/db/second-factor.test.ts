// The database's own check of the second factor (Stage 5.8, N18): someone who knows the password
// can skip the panel and ask the database directly, so a session without the code (aal1) must get
// nothing. Also proves that the rollback SQL brings back the old functions.
import { readFileSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asOwner, asUser, createTestDb } from "./test-db";

const SUPER = "00000000-0000-4000-8000-000000000001"; // has a second factor
const MANAGER = "00000000-0000-4000-8000-000000000002"; // has a second factor
const PLAIN = "00000000-0000-4000-8000-000000000003"; // superadmin without one
const UNFINISHED = "00000000-0000-4000-8000-000000000004"; // started connecting, never confirmed
const REVOKED = "00000000-0000-4000-8000-000000000005"; // second factor, but access taken away

let db: PGlite;

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(`
    insert into auth.users (id) values ('${SUPER}'), ('${MANAGER}'), ('${PLAIN}'), ('${UNFINISHED}'), ('${REVOKED}');
    insert into public.staff (user_id, role, is_active) values
      ('${SUPER}', 'superadmin', true), ('${MANAGER}', 'content_manager', true), ('${PLAIN}', 'superadmin', true),
      ('${UNFINISHED}', 'content_manager', true), ('${REVOKED}', 'superadmin', false);
    insert into auth.mfa_factors (user_id, status) values
      ('${SUPER}', 'verified'), ('${MANAGER}', 'verified'), ('${UNFINISHED}', 'unverified'), ('${REVOKED}', 'verified');
    insert into public.floors (level, name_uz, svg_path) values (1, '1-qavat', '/maps/floor-1.svg');
    insert into public.shops (slug, name, floor_id, is_hidden) values ('hidden', 'Hidden', 1, true);
    insert into public.mall_info (name_uz) values ('Demo Mall');
    insert into public.tenants (shop_id, display_name) select id, 'Ali' from public.shops;
    insert into public.promotions (terms_uz, source_lang, starts_on, ends_on) values ('waiting', 'uz', current_date, current_date);
    insert into public.daily_stats (day, metric, hits) values (current_date, 'visit', 1);
  `);
});
afterAll(async () => {
  await db?.close();
});

const PRIVATE = ["promotions", "shops", "audit_log", "daily_stats", "tenants"];
async function visible(userId: string, aal: "aal1" | "aal2") {
  return asUser(db, userId, async (tx) => {
    const counts: Record<string, number> = {};
    for (const table of PRIVATE) {
      const { rows } = await tx.query<{ n: number }>(`select count(*)::int as n from public.${table}`);
      counts[table] = rows[0].n;
    }
    return counts;
  }, aal);
}
const nothing = Object.fromEntries(PRIVATE.map((t) => [t, 0]));

describe("a person with a second factor", () => {
  it("reads nothing with the password only", async () => {
    expect(await visible(SUPER, "aal1")).toEqual(nothing);
    expect(await visible(MANAGER, "aal1")).toEqual(nothing);
    const { rows } = await asUser(db, SUPER, (tx) => tx.query("select user_id from public.staff"));
    expect(rows).toEqual([{ user_id: SUPER }]); // only their own row, as anyone signed in
  });

  it("changes nothing with the password only", async () => {
    const changed = await asUser(db, SUPER, async (tx) => {
      const counts = [];
      for (const sql of [
        "update public.promotions set status = 'approved'",
        "update public.shops set is_hidden = false",
        "update public.mall_info set phone = '+998000000000'",
        "update public.staff set is_active = false",
        "delete from public.tenants",
      ]) counts.push((await tx.query(sql)).affectedRows);
      return counts;
    });
    expect(changed).toEqual([0, 0, 0, 0, 0]);
    for (const sql of [
      "insert into public.promotions (terms_uz, source_lang, starts_on, ends_on) values ('x', 'uz', current_date, current_date)",
      `insert into public.staff (user_id, role) values ('${SUPER}', 'superadmin')`,
      "insert into public.tenants (shop_id, display_name) values (1, 'x')",
      "insert into public.shops (slug, name, floor_id) values ('x', 'x', 1)",
    ]) {
      await expect(asUser(db, SUPER, (tx) => tx.query(sql))).rejects.toThrow(/row-level security/);
    }
  });

  it("works as before after the code", async () => {
    for (const count of Object.values(await visible(SUPER, "aal2"))) expect(count).toBeGreaterThan(0);
    const manager = await visible(MANAGER, "aal2");
    expect(manager.promotions).toBe(1);
    expect(manager.tenants).toBe(0); // the code does not make a manager a superadmin
  });

  it("still gets nothing with the code when their access was taken away", async () => {
    expect(await visible(REVOKED, "aal2")).toEqual(nothing);
  });

  it("is refused when the token does not say how they signed in", async () => {
    const n = await asOwner(db, async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: SUPER })]);
      await tx.exec("set local role authenticated");
      return (await tx.query("select 1 from public.promotions")).rows.length;
    });
    expect(n).toBe(0);
  });
});

describe("a person without a second factor", () => {
  it("works with the password only, also when connecting was never finished", async () => {
    for (const count of Object.values(await visible(PLAIN, "aal1"))) expect(count).toBeGreaterThan(0);
    expect((await visible(UNFINISHED, "aal1")).promotions).toBe(1);
  });
});

it("API users cannot call the new function by themselves", async () => {
  await expect(asUser(db, PLAIN, (tx) => tx.query("select private.second_factor_ok()"))).rejects.toThrow(/permission denied/);
});

// Last: it changes the functions for the whole file.
it("the rollback SQL brings back exactly the functions of 0.6.0", async () => {
  const read = (path: string) => readFileSync(new URL(`../../supabase/${path}`, import.meta.url), "utf8");
  const functions = async () => (await db.query<{ proname: string; prosrc: string }>(
    "select proname, prosrc from pg_proc where pronamespace = 'private'::regnamespace and proname <> 'write_audit_log' order by proname",
  )).rows;
  await db.exec(read("rollback/20261226160000_second_factor.sql"));
  const original = read("migrations/20261221111224_staff_tenants_promotions.sql");
  const after = await functions();
  expect(after.map((f) => f.proname)).toEqual(["is_staff", "is_superadmin"]);
  for (const f of after) expect(original).toContain(f.prosrc);
  expect((await visible(SUPER, "aal1")).tenants).toBe(1);
  // And the migration can be applied again after it.
  await db.exec(read("migrations/20261226160000_second_factor.sql"));
  expect(await visible(SUPER, "aal1")).toEqual(nothing);
});
