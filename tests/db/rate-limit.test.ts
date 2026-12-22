// Rate limit counter (Stage 2.8, N14): it counts per key, stops at the maximum,
// and no API role (visitor or signed in) can call it or read its table.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asRole, createTestDb } from "./test-db";

let db: PGlite;
beforeAll(async () => { db = await createTestDb(); });
afterAll(async () => { await db.close(); });

const hit = async (key: string) =>
  (await db.query<{ ok: boolean }>("select public.rate_limit_hit($1, 60, 3) as ok", [key])).rows[0].ok;

describe("rate_limit_hit", () => {
  it("allows 3 hits and refuses the 4th, per key", async () => {
    expect([await hit("a"), await hit("a"), await hit("a"), await hit("a")]).toEqual([true, true, true, false]);
    expect(await hit("b")).toBe(true);
  });
  it("has an index on window_start, so cleaning old windows is not a full table scan (security review L4)", async () => {
    const { rows } = await db.query<{ indexdef: string }>(
      "select indexdef from pg_indexes where tablename = 'rate_limits' and indexname = 'rate_limits_window_start_idx'");
    expect(rows[0]?.indexdef).toContain("(window_start)");
  });
  it("is closed to visitors and signed-in users", async () => {
    for (const role of ["anon", "authenticated"] as const) {
      await expect(asRole(db, role, (tx) => tx.query("select public.rate_limit_hit('x', 60, 3)"))).rejects.toThrow(/permission denied/);
      await expect(asRole(db, role, (tx) => tx.query("select * from public.rate_limits"))).rejects.toThrow(/permission denied/);
    }
  });
});
