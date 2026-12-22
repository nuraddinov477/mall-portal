// Role tests for Stage 2.1
// (supabase/migrations/20261221111224_staff_tenants_promotions.sql).
// They protect the rights table of PRD section 3 and N13/F27: a content
// manager cannot grant access, a person whose access was revoked can do
// nothing, visitors see only approved promotions that have not ended, and
// the audit log records who changed what without keeping tenants' personal data.
import type { PGlite, Transaction } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asOwner, asRole, asUser, createTestDb } from "./test-db";

const SUPER = "00000000-0000-4000-8000-000000000001";
const MANAGER = "00000000-0000-4000-8000-000000000002";
const REVOKED = "00000000-0000-4000-8000-000000000003"; // was a content manager
const OUTSIDER = "00000000-0000-4000-8000-000000000004"; // signed in, no staff row
const NEWCOMER = "00000000-0000-4000-8000-000000000005"; // signed in, gets a role in a test

const RLS_REFUSED = /violates row-level security policy/;

let db: PGlite;

beforeAll(async () => {
  db = await createTestDb();
  // Fixtures, written as the table owner. "today" is the date in Tashkent,
  // the same date the promotions policy uses.
  await db.exec(`
    insert into auth.users (id) values
      ('${SUPER}'), ('${MANAGER}'), ('${REVOKED}'), ('${OUTSIDER}'), ('${NEWCOMER}');
    insert into public.staff (user_id, role, is_active) values
      ('${SUPER}', 'superadmin', true),
      ('${MANAGER}', 'content_manager', true),
      ('${REVOKED}', 'content_manager', false);

    insert into public.floors (level, name_uz, svg_path) values (1, '1-qavat', '/maps/floor-1.svg');
    insert into public.categories (slug, name_uz, name_ru) values ('ayollar', 'Ayollar', 'Женщинам');
    insert into public.shops (slug, name, floor_id, is_hidden) values
      ('visible', 'Visible', 1, false),
      ('hidden', 'Hidden', 1, true);
    insert into public.mall_info (name_uz) values ('Demo Mall');

    insert into public.tenants (shop_id, display_name, telegram_id, consent_at)
      select id, 'Ali, Visible', 123456789, now() from public.shops where slug = 'visible';

    create temporary table today as select (now() at time zone 'Asia/Tashkent')::date as d;
    insert into public.promotions (shop_id, terms_uz, source_lang, starts_on, ends_on, status, reject_reason)
      select s.id, p.terms, 'uz', t.d - 7, t.d + p.ends_in, p.status, p.reason
      from today t, (values
        ('visible', 'ends today',    0, 'approved', null),
        ('visible', 'ended',        -1, 'approved', null),
        ('visible', 'pending',       3, 'pending',  null),
        ('visible', 'rejected',      3, 'rejected', 'No image'),
        ('hidden',  'hidden shop',   3, 'approved', null)
      ) as p(shop, terms, ends_in, status, reason)
      join public.shops s on s.slug = p.shop;
    insert into public.promotions (shop_id, terms_uz, source_lang, starts_on, ends_on, status)
      select null, 'whole mall', 'uz', d, d + 3, 'approved' from today;
    drop table today;
  `);
});

afterAll(async () => {
  await db?.close();
});

const PUBLIC_PROMOTIONS = ["ends today", "whole mall"];

// Promotion texts visible to a visitor ("anon") or to a signed-in user id.
async function promotionTerms(who: "anon" | string): Promise<string[]> {
  const query = (tx: Transaction) =>
    tx.query<{ terms_uz: string }>("select terms_uz from public.promotions order by terms_uz");
  const { rows } = who === "anon" ? await asRole(db, "anon", query) : await asUser(db, who, query);
  return rows.map((r) => r.terms_uz);
}

async function rowCount(userId: string, table: string): Promise<number> {
  const { rows } = await asUser(db, userId, (tx) =>
    tx.query<{ n: number }>(`select count(*)::int as n from public.${table}`),
  );
  return rows[0].n;
}

describe("promotions a visitor sees", () => {
  it("are only approved ones that have not ended, of visible shops or the whole mall", async () => {
    expect(await promotionTerms("anon")).toEqual(PUBLIC_PROMOTIONS);
  });

  it("are the same for a signed-in user without a staff role", async () => {
    expect(await promotionTerms(OUTSIDER)).toEqual(PUBLIC_PROMOTIONS);
  });

  // Security review P2: before, the database showed an approved promotion before its start
  // date to anyone with the public key; only the site's own code hid it.
  it("do not include an approved promotion that has not started yet, but staff still see it", async () => {
    const future = `insert into public.promotions (terms_uz, source_lang, starts_on, ends_on, status)
      values ('not started', 'uz', (now() at time zone 'Asia/Tashkent')::date + 2,
              (now() at time zone 'Asia/Tashkent')::date + 5, 'approved')`;
    const terms = (tx: Transaction) => tx.query<{ terms_uz: string }>("select terms_uz from public.promotions order by terms_uz");
    for (const role of ["anon", "authenticated"] as const) {
      const rows = await asOwner(db, async (tx) => {
        await tx.exec(future);
        await tx.exec(`set local role ${role}`);
        return (await terms(tx)).rows.map((r) => r.terms_uz);
      });
      expect(rows).toEqual(PUBLIC_PROMOTIONS);
    }
    const seenByManager = await asOwner(db, async (tx) => {
      await tx.exec(future);
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MANAGER, role: "authenticated" })]);
      await tx.exec("set local role authenticated");
      return (await terms(tx)).rows.map((r) => r.terms_uz);
    });
    expect(seenByManager).toContain("not started");
  });

  it("do not include tenants, staff or the audit log", async () => {
    for (const table of ["tenants", "staff", "audit_log"]) {
      await expect(
        asRole(db, "anon", (tx) => tx.query(`select * from public.${table}`)),
      ).rejects.toThrow(new RegExp(`permission denied for table ${table}`));
    }
  });
});

describe.each([
  ["a signed-in user without a staff role", OUTSIDER],
  ["a content manager whose access was revoked", REVOKED],
])("%s", (_label, userId) => {
  it("sees no tenants, no staff rows of others and no audit log", async () => {
    expect(await rowCount(userId, "tenants")).toBe(0);
    expect(await rowCount(userId, "audit_log")).toBe(0);
    const { rows } = await asUser(db, userId, (tx) =>
      tx.query<{ user_id: string }>("select user_id from public.staff"),
    );
    expect(rows.every((r) => r.user_id === userId)).toBe(true);
  });

  it("cannot approve a pending promotion", async () => {
    const changed = await asUser(db, userId, async (tx) => {
      const result = await tx.query("update public.promotions set status = 'approved' where terms_uz = 'pending'");
      return result.affectedRows;
    });
    expect(changed).toBe(0);
  });

  it("cannot add a promotion", async () => {
    await expect(
      asUser(db, userId, (tx) =>
        tx.query(`insert into public.promotions (terms_uz, source_lang, starts_on, ends_on)
                  values ('fake', 'uz', current_date, current_date)`),
      ),
    ).rejects.toThrow(RLS_REFUSED);
  });

  it("cannot give themselves a role", async () => {
    await expect(
      asUser(db, userId, (tx) =>
        tx.query(`insert into public.staff (user_id, role) values ('${NEWCOMER}', 'superadmin')`),
      ),
    ).rejects.toThrow(RLS_REFUSED);
    const changed = await asUser(db, userId, async (tx) => {
      const result = await tx.query(`update public.staff set role = 'superadmin', is_active = true`);
      return result.affectedRows;
    });
    expect(changed).toBe(0);
  });
});

describe("a content manager", () => {
  it("sees every promotion, hidden shops included", async () => {
    expect(await promotionTerms(MANAGER)).toHaveLength(6);
    expect(await rowCount(MANAGER, "shops")).toBe(2);
  });

  it("can approve a promotion, add one for the whole mall, and edit the catalog", async () => {
    const results = await asUser(db, MANAGER, async (tx) => {
      const approved = await tx.query(
        `update public.promotions set status = 'approved', reviewed_by = '${MANAGER}', reviewed_at = now()
         where terms_uz = 'pending'`,
      );
      await tx.query(`insert into public.promotions (terms_ru, source_lang, starts_on, ends_on)
                      values ('Скидки', 'ru', current_date, current_date + 1)`);
      const unhidden = await tx.query("update public.shops set is_hidden = false where slug = 'hidden'");
      await tx.query(`insert into public.shop_categories (shop_id, category_id)
                      select s.id, c.id from public.shops s, public.categories c where s.slug = 'visible'`);
      const mall = await tx.query("update public.mall_info set phone = '+998000000000'");
      return [approved.affectedRows, unhidden.affectedRows, mall.affectedRows];
    });
    expect(results).toEqual([1, 1, 1]);
  });

  it("cannot delete a shop or a promotion", async () => {
    await expect(
      asUser(db, MANAGER, (tx) => tx.query("delete from public.shops where slug = 'visible'")),
    ).rejects.toThrow(/permission denied for table shops/);
    await expect(
      asUser(db, MANAGER, (tx) => tx.query("delete from public.promotions")),
    ).rejects.toThrow(/permission denied for table promotions/);
  });

  it("cannot grant access: no new staff, no superadmin role for themselves (N13)", async () => {
    await expect(
      asUser(db, MANAGER, (tx) =>
        tx.query(`insert into public.staff (user_id, role) values ('${NEWCOMER}', 'content_manager')`),
      ),
    ).rejects.toThrow(RLS_REFUSED);
    const { changed, role } = await asUser(db, MANAGER, async (tx) => {
      const result = await tx.query(`update public.staff set role = 'superadmin' where user_id = '${MANAGER}'`);
      const { rows } = await tx.query<{ role: string }>(
        `select role from public.staff where user_id = '${MANAGER}'`,
      );
      return { changed: result.affectedRows, role: rows[0].role };
    });
    expect(changed).toBe(0);
    expect(role).toBe("content_manager");
  });

  it("sees only their own staff row and no tenants", async () => {
    expect(await rowCount(MANAGER, "staff")).toBe(1);
    expect(await rowCount(MANAGER, "tenants")).toBe(0);
    await expect(
      asUser(db, MANAGER, (tx) =>
        tx.query(`insert into public.tenants (shop_id, display_name) select id, 'X' from public.shops limit 1`),
      ),
    ).rejects.toThrow(RLS_REFUSED);
  });

  it("can read the audit log", async () => {
    expect(await rowCount(MANAGER, "audit_log")).toBeGreaterThan(0);
  });
});

describe("a superadmin", () => {
  it("can give a role, then revoke it", async () => {
    const isActive = await asUser(db, SUPER, async (tx) => {
      await tx.query(`insert into public.staff (user_id, role) values ('${NEWCOMER}', 'content_manager')`);
      await tx.query(`update public.staff set is_active = false where user_id = '${NEWCOMER}'`);
      const { rows } = await tx.query<{ is_active: boolean }>(
        `select is_active from public.staff where user_id = '${NEWCOMER}'`,
      );
      return rows[0].is_active;
    });
    expect(isActive).toBe(false);
  });

  it("sees all staff and tenants, and can add and remove a tenant", async () => {
    expect(await rowCount(SUPER, "staff")).toBe(3);
    expect(await rowCount(SUPER, "tenants")).toBe(1);
    const left = await asUser(db, SUPER, async (tx) => {
      await tx.query(`insert into public.tenants (shop_id, display_name, invite_code_hash, invite_expires_at)
                      select id, 'Vali, Visible', repeat('a', 64), now() + interval '24 hours'
                      from public.shops where slug = 'visible'`);
      const removed = await tx.query("delete from public.tenants");
      return removed.affectedRows;
    });
    expect(left).toBe(2);
  });
});

describe("the audit log", () => {
  it("records who changed a shop, with the old and the new value (F30)", async () => {
    const entry = await asOwner(db, async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MANAGER })]);
      await tx.exec("set local role authenticated");
      await tx.query("update public.shops set name = 'Renamed' where slug = 'visible'");
      const { rows } = await tx.query<{
        actor_id: string;
        action: string;
        old_name: string;
        new_name: string;
      }>(`select actor_id, action, old_data->>'name' as old_name, new_data->>'name' as new_name
          from public.audit_log where table_name = 'shops' order by id desc limit 1`);
      return rows[0];
    });
    expect(entry).toEqual({ actor_id: MANAGER, action: "update", old_name: "Visible", new_name: "Renamed" });
  });

  it("keeps no tenant name, Telegram ID or invite code hash", async () => {
    const { rows } = await asOwner(db, (tx) =>
      tx.query<{ data: Record<string, unknown> }>(
        "select coalesce(new_data, old_data) as data from public.audit_log where table_name = 'tenants'",
      ),
    );
    expect(rows.length).toBeGreaterThan(0);
    for (const { data } of rows) {
      expect(Object.keys(data)).not.toContain("display_name");
      expect(Object.keys(data)).not.toContain("telegram_id");
      expect(Object.keys(data)).not.toContain("invite_code_hash");
    }
  });

  it("cannot be written or changed through the API, not even by a superadmin", async () => {
    for (const sql of [
      "insert into public.audit_log (table_name, action) values ('shops', 'update')",
      "update public.audit_log set table_name = 'x'",
      "delete from public.audit_log",
    ]) {
      await expect(asUser(db, SUPER, (tx) => tx.query(sql))).rejects.toThrow(
        /permission denied for table audit_log/,
      );
    }
  });
});

describe("data rules in the tables", () => {
  it.each([
    ["a rejection without a reason", "update public.promotions set status = 'rejected' where terms_uz = 'pending'"],
    ["an end date before the start date", "update public.promotions set ends_on = starts_on - 1 where terms_uz = 'pending'"],
    ["a text missing in the language it was sent in", "update public.promotions set terms_uz = null where terms_uz = 'pending'"],
    ["a Telegram ID without consent", "update public.tenants set consent_at = null"],
    ["an invite code without an expiry", "update public.tenants set invite_code_hash = repeat('b', 64)"],
  ])("refuse %s", async (_label, sql) => {
    await expect(asOwner(db, (tx) => tx.query(sql))).rejects.toThrow(/violates check constraint/);
  });
});
