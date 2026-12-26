// F25 and F35 on the real migrations: the shopkeeper hears what staff decided, a broken Telegram
// never stops the decision, and a shopkeeper cancels only their own promotions.
import type { PGlite } from "@electric-sql/pglite";
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { changePromotion, reviewPromotion } from "@/app/[locale]/admin/promo-actions";
import { notifyShopkeeper } from "@/lib/promotion-notice";
import { tashkentToday } from "@/lib/promotions";
import { cancelOwnPromotion, ownPromotions } from "@/lib/tenant-promotions";
import { fakeSupabase } from "./fake-supabase";
import { createTestDb } from "./test-db";

const MANAGER = "00000000-0000-4000-8000-000000000002";
const day = (offset: number) => tashkentToday(new Date(Date.now() + offset * 86400e3));
let db: PGlite;
let waiting: Promise<unknown>[]; // what after() was given
const telegram = vi.fn();
const logged = vi.spyOn(console, "error").mockImplementation(() => {});

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), refresh: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("next/server", () => ({ after: (fn: () => Promise<unknown>) => { waiting.push(fn()); } }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`to ${path}`); } }));
vi.mock("@/lib/auth", () => ({ requireStaff: async () => ({ userId: MANAGER }), requireSuperadmin: vi.fn() }));
vi.mock("@/lib/supabase-server", () => ({
  createAdminClient: () => fakeSupabase(db, (fn) => db.transaction(async (tx) => { await tx.exec("set local role service_role"); return fn(tx); }) as never),
  createUserClient: async () => fakeSupabase(db, (fn) => db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MANAGER })]);
    await tx.exec("set local role authenticated");
    return fn(tx);
  }) as never),
}));
const bot = () => fakeSupabase(db) as unknown as SupabaseClient;

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ locale: "uz", ...fields })) data.set(key, value);
  return data;
};
const review = (id: number, fields: Record<string, string>) => reviewPromotion(form({ id: String(id), ...fields })).catch((e: Error) => e.message);
const press = (change: string, id: number) => changePromotion(undefined, form({ change, id: String(id) }));
const row = async (id: number) =>
  (await db.query<{ status: string; reviewed_at: Date | null }>("select status, reviewed_at from public.promotions where id = $1", [id])).rows[0];
const messages = () => telegram.mock.calls.map(([, init]) => JSON.parse(init.body));

const WAITING = 1, LIVE = 2, OTHERS = 3, MALL = 4, ENDED = 5;
const ME = 1, OTHER = 2;

beforeAll(async () => {
  db = await createTestDb();
  await db.exec(`
    insert into auth.users (id) values ('${MANAGER}');
    insert into public.staff (user_id, role, is_active) values ('${MANAGER}', 'content_manager', true);
    insert into public.floors (level, name_uz, svg_path) values (1, '1-qavat', '/maps/x.svg');
    insert into public.shops (slug, name, floor_id) select 'qadam', 'Qadam', id from public.floors;
    insert into public.tenants (shop_id, display_name, telegram_id, consent_at)
      select s.id, v.name, v.tg, now() from public.shops s, (values ('Men', 111), ('Boshqa', 222)) v(name, tg);
  `);
});
beforeEach(async () => {
  waiting = [];
  logged.mockClear();
  telegram.mockReset().mockResolvedValue(new Response("{}"));
  vi.stubGlobal("fetch", telegram);
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:secret");
  vi.stubEnv("SITE_URL", "https://mall.example/");
  await db.exec(`
    truncate public.promotions restart identity;
    insert into public.promotions (shop_id, tenant_id, terms_uz, source_lang, starts_on, ends_on, status, reviewed_at) values
      (1, ${ME},    'kutmoqda', 'uz', '${day(-9)}', '${day(5)}',  'pending',  null),
      (1, ${ME},    'saytda',   'uz', '${day(-9)}', '${day(5)}',  'approved', now()),
      (1, ${OTHER}, 'boshqa',   'uz', '${day(-9)}', '${day(5)}',  'approved', now()),
      (null, null,  'markaz',   'uz', '${day(-9)}', '${day(5)}',  'approved', now()),
      (1, ${ME},    'tugagan',  'uz', '${day(-9)}', '${day(-1)}', 'approved', now());
  `);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
afterAll(async () => { await db?.close(); });

describe("the shopkeeper hears the decision (F25)", () => {
  it("approved, stopped and brought back", async () => {
    expect(await review(WAITING, { decision: "approve", terms_uz: "kutmoqda" })).toContain("done=1");
    await press("stop", WAITING);
    await press("restore", WAITING);
    await Promise.all(waiting);
    expect(messages().map((m) => m.chat_id)).toEqual([111, 111, 111]);
    expect(messages().map((m) => m.text.split(" ")[0])).toEqual(["✅", "⏸", "▶️"]);
    expect(messages()[0].reply_markup.inline_keyboard[0][0].url).toBe("https://mall.example/uz/promotions");
  });
  it("rejected, with the reason", async () => {
    await review(WAITING, { decision: "reject", reject_reason: "Sana xato" });
    await Promise.all(waiting);
    expect(messages()[0].text).toContain("Sababi: Sana xato");
  });
  it("says nothing for the mall's own promotion, a corrected text or a decision that did not happen", async () => {
    await press("stop", MALL);
    await changePromotion(undefined, form({ change: "save", id: String(LIVE), terms_uz: "yangi", starts_on: day(0), ends_on: day(3) }));
    expect(await review(LIVE, { decision: "approve", terms_uz: "x" })).toContain("error=failed");
    await Promise.all(waiting);
    expect(telegram).not.toHaveBeenCalled();
  });
});

describe("a message that cannot be sent never stops the decision", () => {
  it.each([
    ["no connection", () => telegram.mockRejectedValue(new Error("connect https://api.telegram.org/bot123:secret"))],
    ["the bot is blocked", () => telegram.mockResolvedValue(new Response("{}", { status: 403 }))],
    ["no token", () => vi.stubEnv("TELEGRAM_BOT_TOKEN", "")],
  ])("%s", async (_name, breakIt) => {
    breakIt();
    expect(await review(WAITING, { decision: "approve", terms_uz: "kutmoqda" })).toContain("done=1");
    expect(await press("stop", LIVE)).toEqual({ done: "stop" });
    await Promise.all(waiting); // nothing is thrown
    expect((await row(WAITING)).status).toBe("approved");
    expect((await row(LIVE)).status).toBe("cancelled");
    expect(await notifyShopkeeper(WAITING, "approved")).toBe("failed");
    expect(JSON.stringify(logged.mock.calls)).not.toMatch(/secret|111/); // no token and no Telegram ID in the logs
  });
});

describe("a shopkeeper cancels their own promotion (F35)", () => {
  it("sees only their own open ones", async () => {
    expect((await ownPromotions(bot(), ME, day(0))).map((p) => p.terms)).toEqual(["saytda", "kutmoqda"]);
    expect((await ownPromotions(bot(), OTHER, day(0))).map((p) => p.terms)).toEqual(["boshqa"]);
  });
  it("cancels a waiting and an approved one", async () => {
    for (const id of [WAITING, LIVE]) {
      expect(await cancelOwnPromotion(bot(), ME, id)).toBe(true);
      expect(await row(id)).toEqual({ status: "cancelled", reviewed_at: null });
      expect(await cancelOwnPromotion(bot(), ME, id)).toBe(false); // a second tap
    }
    expect(await ownPromotions(bot(), ME, day(0))).toEqual([]);
  });
  it("cannot touch another shopkeeper's promotion, not even in the same shop, nor the mall's", async () => {
    for (const id of [OTHERS, MALL]) {
      expect(await cancelOwnPromotion(bot(), ME, id)).toBe(false);
      expect((await row(id)).status).toBe("approved");
    }
  });
  it("staff can neither bring it back nor approve it afterwards", async () => {
    await cancelOwnPromotion(bot(), ME, WAITING);
    await cancelOwnPromotion(bot(), ME, LIVE);
    for (const id of [WAITING, LIVE]) expect((await press("restore", id))?.error).toBe("stale");
    expect(await review(WAITING, { decision: "approve", terms_uz: "x" })).toContain("error=failed");
    expect((await row(WAITING)).status).toBe("cancelled");
  });
  it("a promotion that staff stopped is still brought back by staff", async () => {
    await db.query("update public.promotions set reviewed_at = null where id = $1", [LIVE]); // the first demo promotions have no review
    await press("stop", LIVE);
    expect(await press("restore", LIVE)).toEqual({ done: "restore" });
  });
  it("an ended one is not listed", async () => {
    expect((await ownPromotions(bot(), ME, day(0))).some((p) => p.id === ENDED)).toBe(false);
  });
});
