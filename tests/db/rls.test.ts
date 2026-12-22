// Row Level Security (RLS) tests for the public catalog
// (supabase/migrations/20261218151000_public_catalog.sql).
// They protect one promise: the publishable key is public, so anyone may
// READ the catalog through the API, but no visitor and no signed-in user
// without a staff role may change it or see hidden shops and QR codes.
// What staff may do is tested in roles.test.ts (Stage 2.1).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type ApiRole, asOwner, asRole, createTestDb } from "./test-db";

const ROLES: ApiRole[] = ["anon", "authenticated"];

// Every privilege the API roles hold (the second lock). qr_codes is left out on
// purpose: only the server reads it. A new privilege must be added here on
// purpose, or the privileges test fails. RLS policies decide which rows each
// privilege reaches: authenticated users without a staff row reach none.
const PRIVILEGES: Record<ApiRole, Record<string, string[]>> = {
  anon: {
    categories: ["SELECT"],
    floors: ["SELECT"],
    mall_info: ["SELECT"],
    promotions: ["SELECT"],
    shop_categories: ["SELECT"],
    shops: ["SELECT"],
  },
  authenticated: {
    audit_log: ["SELECT"],
    categories: ["SELECT"],
    daily_stats: ["SELECT"],
    floors: ["SELECT"],
    mall_info: ["SELECT", "UPDATE"],
    promotions: ["INSERT", "SELECT", "UPDATE"],
    shop_categories: ["DELETE", "INSERT", "SELECT"],
    shops: ["INSERT", "SELECT", "UPDATE"],
    staff: ["INSERT", "SELECT", "UPDATE"],
    tenants: ["DELETE", "INSERT", "SELECT", "UPDATE"],
  },
};

let db: PGlite;

beforeAll(async () => {
  db = await createTestDb();
  // Fixtures, written as the table owner: 2 floors, 2 categories,
  // 2 visible shops and 1 hidden shop, each linked to a category.
  await db.exec(`
    insert into public.floors (level, name_uz, svg_path) values
      (1, '1-qavat', '/maps/floor-1.svg'),
      (2, '2-qavat', '/maps/floor-2.svg');
    insert into public.categories (slug, name_uz, name_ru) values
      ('ayollar', 'Ayollar', 'Женщинам'),
      ('bolalar', 'Bolalar', 'Детям');
    insert into public.shops (slug, name, floor_id, is_hidden) values
      ('visible-one', 'Visible One', 1, false),
      ('visible-two', 'Visible Two', 2, false),
      ('hidden-one',  'Hidden One',  1, true);
    insert into public.shop_categories (shop_id, category_id)
      select s.id, c.id from public.shops s, public.categories c
      where (s.slug, c.slug) in (('visible-one', 'ayollar'), ('visible-two', 'bolalar'), ('hidden-one', 'ayollar'));
    insert into public.mall_info (name_uz) values ('Demo Mall');
    insert into public.qr_codes (slug, name) values ('entrance', 'Main entrance');
  `);
});

afterAll(async () => {
  await db?.close();
});

describe.each(ROLES)("reading as %s", (role) => {
  it("sees every floor", async () => {
    const { rows } = await asRole(db, role, (tx) => tx.query("select level from public.floors"));
    expect(rows).toHaveLength(2);
  });

  it("sees every category", async () => {
    const { rows } = await asRole(db, role, (tx) => tx.query("select slug from public.categories"));
    expect(rows).toHaveLength(2);
  });

  it("sees the mall info", async () => {
    const { rows } = await asRole(db, role, (tx) => tx.query("select name_uz from public.mall_info"));
    expect(rows).toEqual([{ name_uz: "Demo Mall" }]);
  });

  it("sees visible shops but not the hidden one", async () => {
    const { rows } = await asRole(db, role, (tx) =>
      tx.query<{ slug: string }>("select slug from public.shops order by slug"),
    );
    expect(rows.map((r) => r.slug)).toEqual(["visible-one", "visible-two"]);
  });

  it("does not see the category links of a hidden shop", async () => {
    const { rows } = await asRole(db, role, (tx) => tx.query("select * from public.shop_categories"));
    expect(rows).toHaveLength(2);
  });

  it("cannot read QR codes at all", async () => {
    await expect(
      asRole(db, role, (tx) => tx.query("select * from public.qr_codes")),
    ).rejects.toThrow(/permission denied for table qr_codes/);
  });
});

// anon has no write privilege at all, so Postgres refuses before RLS runs.
// authenticated has write privileges for staff, so for a user without a staff
// row it is RLS that refuses (the error differs, the result is the same).
const REFUSED_INSERT: Record<ApiRole, RegExp> = {
  anon: /permission denied for table shops/,
  authenticated: /violates row-level security policy for table "shops"/,
};

describe.each(ROLES)("writing as %s", (role) => {
  it("cannot add a shop", async () => {
    await expect(
      asRole(db, role, (tx) =>
        tx.query("insert into public.shops (slug, name, floor_id) values ('fake', 'Fake', 1)"),
      ),
    ).rejects.toThrow(REFUSED_INSERT[role]);
  });

  it("cannot unhide a hidden shop", async () => {
    if (role === "anon") {
      await expect(
        asRole(db, role, (tx) =>
          tx.query("update public.shops set is_hidden = false where slug = 'hidden-one'"),
        ),
      ).rejects.toThrow(/permission denied for table shops/);
      return;
    }
    const changed = await asRole(db, role, async (tx) => {
      const result = await tx.query("update public.shops set is_hidden = false where slug = 'hidden-one'");
      return result.affectedRows;
    });
    expect(changed).toBe(0);
  });

  it("cannot delete a shop", async () => {
    await expect(
      asRole(db, role, (tx) => tx.query("delete from public.shops where slug = 'visible-one'")),
    ).rejects.toThrow(/permission denied for table shops/);
  });
});

describe("privileges and RLS on every table", () => {
  it("gives the API roles exactly the listed privileges, and nothing on qr_codes", async () => {
    const { rows } = await asOwner(db, (tx) =>
      tx.query<{ table_name: string; role: string; privilege: string }>(`
        select c.relname as table_name, r.role, p.privilege
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
        cross join (values ('anon'), ('authenticated')) as r(role)
        cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'),
                           ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) as p(privilege)
        where c.relkind = 'r' and has_table_privilege(r.role, c.oid, p.privilege)
        order by 1, 2, 3
      `),
    );
    const key = (r: { table_name: string; role: string; privilege: string }) =>
      `${r.table_name} ${r.role} ${r.privilege}`;
    const expected = ROLES.flatMap((role) =>
      Object.entries(PRIVILEGES[role]).flatMap(([table_name, privileges]) =>
        privileges.map((privilege) => key({ table_name, role, privilege })),
      ),
    );
    expect(rows.map(key).sort()).toEqual(expected.sort());
  });

  it("has RLS turned on for every table in the public schema", async () => {
    const { rows } = await asOwner(db, (tx) =>
      tx.query(`
        select c.relname
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
        where c.relkind = 'r' and not c.relrowsecurity
      `),
    );
    expect(rows).toEqual([]);
  });
});

// Second lock: even if someone grants write rights by mistake,
// RLS has no write policy, so the write still fails or changes nothing.
describe("if write rights were granted by mistake", () => {
  it("RLS still refuses a new shop", async () => {
    await expect(
      asOwner(db, async (tx) => {
        await tx.exec("grant insert on public.shops to anon; set local role anon");
        return tx.query("insert into public.shops (slug, name, floor_id) values ('fake', 'Fake', 1)");
      }),
    ).rejects.toThrow(/violates row-level security policy for table "shops"/);
  });

  it("RLS lets an update or delete touch no row", async () => {
    const changed = await asOwner(db, async (tx) => {
      await tx.exec("grant update, delete on public.shops to anon; set local role anon");
      const updated = await tx.query("update public.shops set name = 'Hacked'");
      const deleted = await tx.query("delete from public.shops");
      return [updated.affectedRows, deleted.affectedRows];
    });
    expect(changed).toEqual([0, 0]);
  });
});
