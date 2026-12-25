// F39: after the approval staff can stop a promotion, bring it back and correct it.
// This runs the real server action (promo-actions.ts) on the real migrations. Only the
// Supabase client is replaced: it sends the same change to the test database as the
// signed-in person, so the role rules (RLS) and the audit log are the real ones.
import type { PGlite } from "@electric-sql/pglite";
import { updateTag } from "next/cache";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { changePromotion } from "@/app/[locale]/admin/promo-actions";
import { tashkentToday } from "@/lib/promotions";
import { asOwner, asRole, createTestDb } from "./test-db";

const SUPER = "00000000-0000-4000-8000-000000000001";
const MANAGER = "00000000-0000-4000-8000-000000000002";
const REVOKED = "00000000-0000-4000-8000-000000000003"; // was a content manager
const OUTSIDER = "00000000-0000-4000-8000-000000000004"; // signed in, no staff row

const day = (offset: number) => tashkentToday(new Date(Date.now() + offset * 86400e3));
let db: PGlite;
let signedIn = "";

vi.mock("next/cache", () => ({ updateTag: vi.fn(), refresh: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));
// The page's own check lets everybody through here, so a refusal below comes from the database.
vi.mock("@/lib/auth", () => ({ requireStaff: async () => ({ userId: signedIn }), requireSuperadmin: vi.fn() }));
vi.mock("@/lib/supabase-server", () => ({ createUserClient: async () => ({ from: update }) }));

// The part of the Supabase client that the action uses: from().update().eq().in().select().
function update(table: string) {
  return {
    update: (values: Record<string, string | null>) => ({
      eq: (key: string, id: number) => ({
        in: (column: string, allowed: string[]) => ({
          select: async () => {
            const names = Object.keys(values);
            const sql = `update public.${table} set ${names.map((name, i) => `${name} = $${i + 3}`).join(", ")}
                         where ${key} = $1 and ${column} = any($2) returning id`;
            try {
              const { rows } = await db.transaction(async (tx) => {
                await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: signedIn })]);
                await tx.exec("set local role authenticated");
                return tx.query(sql, [id, allowed, ...Object.values(values)]);
              });
              return { data: rows, error: null };
            } catch (error) {
              return { data: null, error };
            }
          },
        }),
      }),
    }),
  };
}

const press = (change: string, id: number, fields: Record<string, string> = {}) => {
  const form = new FormData();
  for (const [key, value] of Object.entries({ locale: "uz", id: String(id), change, ...fields })) form.set(key, value);
  return changePromotion(undefined, form);
};

// What a visitor's page gets from the database (lib/promotions.ts reads it as "anon").
const visitorSees = async (): Promise<string[]> => {
  const { rows } = await asRole(db, "anon", (tx) => tx.query<{ terms_uz: string }>("select terms_uz from public.promotions order by id"));
  return rows.map((row) => row.terms_uz);
};
const inDatabase = async (id: number) => {
  const { rows } = await asOwner(db, (tx) =>
    tx.query<{ status: string; terms_uz: string; terms_ru: string | null; ends_on: string }>(
      "select status, terms_uz, terms_ru, ends_on::text from public.promotions where id = $1", [id]));
  return rows[0];
};

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(`
    insert into auth.users (id) values ('${SUPER}'), ('${MANAGER}'), ('${REVOKED}'), ('${OUTSIDER}');
    insert into public.staff (user_id, role, is_active) values
      ('${SUPER}', 'superadmin', true), ('${MANAGER}', 'content_manager', true), ('${REVOKED}', 'content_manager', false);
  `);
});
beforeEach(async () => {
  vi.mocked(updateTag).mockClear();
  await db.exec(`
    truncate public.promotions restart identity;
    insert into public.promotions (terms_uz, source_lang, starts_on, ends_on, status, reject_reason) values
      ('approved', 'uz', '${day(-1)}', '${day(5)}', 'approved', null),
      ('waiting',  'uz', '${day(-1)}', '${day(5)}', 'pending',  null),
      ('rejected', 'uz', '${day(-1)}', '${day(5)}', 'rejected', 'No photo');
  `);
});
afterAll(async () => {
  await db?.close();
});
const APPROVED = 1, WAITING = 2, REJECTED = 3;

describe.each([
  ["a superadmin", SUPER],
  ["a content manager", MANAGER],
])("%s", (_label, userId) => {
  beforeEach(() => { signedIn = userId; });

  it("stops a promotion: it leaves the site at once, the row and the log keep it", async () => {
    expect(await visitorSees()).toEqual(["approved"]);
    expect(await press("stop", APPROVED)).toEqual({ done: "stop" });
    expect(await visitorSees()).toEqual([]);
    expect(updateTag).toHaveBeenCalledWith("promotions"); // the site's saved pages are thrown away
    expect((await inDatabase(APPROVED)).status).toBe("cancelled");
    const { rows } = await db.query(`select actor_id, action, old_data->>'status' as was, new_data->>'status' as now
      from public.audit_log where table_name = 'promotions' order by id desc limit 1`);
    expect(rows[0]).toEqual({ actor_id: userId, action: "update", was: "approved", now: "cancelled" });
  });

  it("brings a stopped promotion back", async () => {
    await press("stop", APPROVED);
    expect(await press("restore", APPROVED)).toEqual({ done: "restore" });
    expect(await visitorSees()).toEqual(["approved"]);
    expect(updateTag).toHaveBeenCalledTimes(2);
  });

  it("corrects the text and the dates, and the promotion stays on the site", async () => {
    const fields = { terms_uz: "tuzatildi", terms_ru: "исправлено", starts_on: day(0), ends_on: day(9) };
    expect(await press("save", APPROVED, fields)).toEqual({ done: "save" });
    expect(await visitorSees()).toEqual(["tuzatildi"]);
    expect(await inDatabase(APPROVED)).toEqual({ status: "approved", terms_uz: "tuzatildi", terms_ru: "исправлено", ends_on: day(9) });
  });

  it("corrects a stopped promotion without putting it back on the site", async () => {
    await press("stop", APPROVED);
    await press("save", APPROVED, { terms_uz: "tuzatildi", starts_on: day(0), ends_on: day(9) });
    expect(await visitorSees()).toEqual([]);
    expect((await inDatabase(APPROVED)).status).toBe("cancelled");
  });

  // The way a new promotion gets approved must not change: only reviewPromotion decides it.
  it("cannot approve, stop or change a waiting or a rejected promotion this way", async () => {
    for (const [id, status] of [[WAITING, "pending"], [REJECTED, "rejected"]] as const) {
      for (const change of ["stop", "restore", "save"]) {
        const result = await press(change, id, { terms_uz: "x", starts_on: day(0), ends_on: day(1) });
        expect(result?.error).toBe("stale");
      }
      expect(await inDatabase(id)).toMatchObject({ status, terms_uz: status === "pending" ? "waiting" : "rejected" });
    }
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("gets the typed text back when a date is wrong, and nothing is saved", async () => {
    const typed = { terms_uz: "uzun matn", terms_ru: "", starts_on: day(3), ends_on: day(1) };
    expect(await press("save", APPROVED, typed)).toEqual({ error: "dates", values: typed });
    expect(await visitorSees()).toEqual(["approved"]);
  });
});

describe.each([
  ["a signed-in user without a staff role", OUTSIDER],
  ["a content manager whose access was revoked", REVOKED],
])("%s", (_label, userId) => {
  it("cannot stop or change a promotion, even past the page's own check", async () => {
    signedIn = userId;
    expect((await press("stop", APPROVED))?.error).toBe("stale");
    expect((await press("save", APPROVED, { terms_uz: "x", starts_on: day(0), ends_on: day(1) }))?.error).toBe("stale");
    expect(await visitorSees()).toEqual(["approved"]);
  });
});

describe("the form", () => {
  beforeEach(() => { signedIn = MANAGER; });
  const period = { starts_on: day(0), ends_on: day(3) };

  it.each([
    ["an unknown button", "delete", APPROVED, {}, "invalid"],
    ["no text at all", "save", APPROVED, { terms_uz: " ", ...period }, "invalid"],
    ["a text that is too long", "save", APPROVED, { terms_uz: "x".repeat(1001), ...period }, "tooLong"],
    ["a last day that has passed", "save", APPROVED, { terms_uz: "x", starts_on: day(-3), ends_on: day(-1) }, "dates"],
    ["a date that is not a date", "save", APPROVED, { terms_uz: "x", starts_on: day(0), ends_on: "31.12.2026" }, "dates"],
    // The database refuses this one: the Uzbek text is the original.
    ["the original text taken away", "save", APPROVED, { terms_ru: "только русский", ...period }, "stale"],
  ])("refuses %s", async (_label, change, id, fields, error) => {
    expect((await press(change, id, fields as Record<string, string>))?.error).toBe(error);
    expect(await inDatabase(APPROVED)).toMatchObject({ status: "approved", terms_uz: "approved" });
  });
});
