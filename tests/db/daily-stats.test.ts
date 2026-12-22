// Daily counters (Stage 3.1; F31, F32): each action adds exactly 1 to its own number, the two QR
// codes are counted apart, made-up keys create no rows, and only staff can read the result.
import { readFileSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { asRole, asUser, createTestDb } from "./test-db";

const MANAGER = "00000000-0000-4000-8000-000000000002";
const OUTSIDER = "00000000-0000-4000-8000-000000000004";
let db: PGlite;

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(readFileSync(new URL("../../supabase/seed.sql", import.meta.url), "utf8"));
  await db.exec(`
    insert into auth.users (id) values ('${MANAGER}'), ('${OUTSIDER}');
    insert into public.staff (user_id, role) values ('${MANAGER}', 'content_manager');
    insert into public.shops (slug, name, floor_id, is_hidden) select 'hidden-one', 'Hidden', id, true from public.floors limit 1;
  `);
});
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec("delete from public.daily_stats"); });

const add = async (metric: string, key: string | null) =>
  (await db.query<{ ok: boolean }>("select public.track_event($1, $2) as ok", [metric, key])).rows[0].ok;
const stats = async () =>
  (await db.query<{ metric: string; key: string; hits: number }>("select metric, key, hits from public.daily_stats order by metric, key")).rows;

describe("track_event", () => {
  it("adds 1 to the number of each action done once", async () => {
    const actions = [["contact", "mall"], ["contact", "qadam"], ["promotion", ""], ["qr", "kirish"], ["qr", "lift-1"],
      ["search", "none"], ["search", "shop:qadam"], ["shop", "qadam"], ["visit", ""]];
    for (const [metric, key] of actions) expect(await add(metric, key), `${metric} ${key}`).toBe(true);
    expect(await stats()).toEqual(actions.map(([metric, key]) => ({ metric, key, hits: 1 })));
  });
  it("counts the two QR codes apart, in one row each", async () => {
    await add("qr", "kirish"); await add("qr", "kirish"); await add("qr", "lift-1");
    expect(await stats()).toEqual([{ metric: "qr", key: "kirish", hits: 2 }, { metric: "qr", key: "lift-1", hits: 1 }]);
  });
  it("writes the Tashkent date", async () => {
    await add("visit", "");
    const { rows } = await db.query<{ ok: boolean }>("select day = (now() at time zone 'Asia/Tashkent')::date as ok from public.daily_stats");
    expect(rows).toEqual([{ ok: true }]);
  });
  it("refuses keys that do not exist and writes nothing", async () => {
    for (const [metric, key] of [["qr", "fake"], ["shop", "fake"], ["shop", "hidden-one"], ["contact", "fake"], ["search", "ali"],
      ["search", "shop:hidden-one"], ["search", "section:fake"], ["visit", "x"], ["hack", ""], ["visit", null]] as const) {
      expect(await add(metric, key), `${metric} ${key}`).toBe(false);
    }
    expect(await stats()).toEqual([]);
  });
});

describe("who may use the counters", () => {
  it("no API role can call track_event", async () => {
    for (const role of ["anon", "authenticated"] as const) {
      await expect(asRole(db, role, (tx) => tx.query("select public.track_event('visit', '')"))).rejects.toThrow(/permission denied/);
    }
  });
  it("staff read the numbers; visitors and signed-in strangers do not", async () => {
    await add("visit", "");
    const read = "select * from public.daily_stats";
    expect((await asUser(db, MANAGER, (tx) => tx.query(read))).rows).toHaveLength(1);
    expect((await asUser(db, OUTSIDER, (tx) => tx.query(read))).rows).toEqual([]);
    await expect(asRole(db, "anon", (tx) => tx.query(read))).rejects.toThrow(/permission denied/);
  });
});
