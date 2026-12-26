/* eslint-disable @typescript-eslint/no-explicit-any -- Telegram payloads are inspected loosely in tests */
// Tests for the Telegram bot (F21–F23, N17). They run the real bot against a
// fake Telegram (every outgoing call is captured) and a small fixed catalog,
// so they protect what a customer is told: shop card, both languages, a button
// that opens the right page, and that /delete removes only the caller's data.
import { beforeEach, describe, expect, it } from "vitest";
import type { Catalog } from "@/lib/catalog";
import type { OwnPromotion } from "@/lib/tenant-promotions";
import { createBot, type BotDeps } from "@/bot";
import { esc, localeFromTelegram, type Notice, noticeReply } from "@/bot/replies";
import { parsePromo } from "@/bot/promo";
import { isTelegramRequest } from "@/bot/secret";

const catalog: Catalog = {
  floors: [{ id: 1, level: 1, name_uz: "1-qavat", name_ru: "1 этаж", svg_path: "x" }],
  categories: [{ id: 1, slug: "shoes", name_uz: "Poyabzal", name_ru: "Обувь", sort_order: 1 }],
  shops: [
    { id: 1, slug: "ayakkabi", name: "Ayakkabi", name_alt: "Аяккаби", keywords: [], description_uz: null, description_ru: null,
      location_uz: "Kirish yonida", location_ru: "У входа", floor_id: 1, map_shape_id: null,
      opens_at: "10:00:00", closes_at: "22:00:00", phone: "+998000000101", telegram: null, image_path: null, category_ids: [1] },
    { id: 2, slug: "poyabzal-plus", name: "Poyabzal <Plus>", name_alt: null, keywords: [], description_uz: null, description_ru: null,
      location_uz: null, location_ru: null, floor_id: 1, map_shape_id: null,
      opens_at: null, closes_at: null, phone: null, telegram: null, image_path: null, category_ids: [1] },
  ],
  mall: { name_uz: "Markaz", name_ru: "Центр", address_uz: "Toshkent", address_ru: "Ташкент", phone: "+998000000100",
    telegram: "markaz", opens_at: "09:00:00", closes_at: "23:00:00", banner_path: null },
};

type Call = { method: string; payload: Record<string, any> };
let calls: Call[];
let tenants: Set<number>;
let allowed: boolean;
let accepted: [string, number][];
let saved: Parameters<BotDeps["createPromotion"]>[0][];
let photosSaved: number;
let photosDeleted: string[];
let hasRoom: boolean;
let own: OwnPromotion[];
let cancelled: Parameters<BotDeps["cancelPromotion"]>[0][];
let deps: BotDeps;

function makeBot() {
  const bot = createBot("123:abc", deps, {
    id: 1, is_bot: true, first_name: "t", username: "t_bot", can_join_groups: true,
    can_read_all_group_messages: false, supports_inline_queries: false,
    can_connect_to_business: false, has_main_web_app: false, has_topics_enabled: false,
    allows_users_to_create_topics: false,
  } as never);
  bot.api.config.use((_prev, method, payload) => {
    calls.push({ method, payload });
    return Promise.resolve({ ok: true, result: true } as never);
  });
  return bot;
}

let n = 0;
const from = (language_code: string) => ({ id: 42, is_bot: false, first_name: "x", language_code });
const message = (text: string, lang = "uz") => ({
  update_id: ++n,
  message: { message_id: n, date: 0, chat: { id: 42, type: "private" as const, first_name: "x" }, from: from(lang), text,
    entities: text.startsWith("/") ? [{ type: "bot_command" as const, offset: 0, length: text.split(/\s/)[0].length }] : undefined },
});
const click = (data: string, lang = "uz") => ({
  update_id: ++n,
  callback_query: { id: String(n), chat_instance: "c", from: from(lang), data,
    message: { message_id: 1, date: 0, chat: { id: 42, type: "private" as const, first_name: "x" } } },
});
const sent = () => calls.filter((c) => c.method === "sendMessage");
const buttons = (c: Call): { url?: string; callback_data?: string }[] => c.payload.reply_markup.inline_keyboard.flat();

beforeEach(() => {
  calls = [];
  tenants = new Set();
  accepted = [];
  allowed = true;
  saved = [];
  photosSaved = 0;
  photosDeleted = [];
  hasRoom = true;
  own = [];
  cancelled = [];
  deps = {
    site: "https://mall.example",
    getCatalog: async () => catalog,
    hasTenantData: async (id) => tenants.has(id),
    deleteTenantData: async (id) => (tenants.delete(id) ? 1 : 0),
    allow: async () => allowed,
    today: () => "2026-12-21",
    inviteValid: async (code) => code === "goodcode12",
    acceptInvite: async (code, id) => { accepted.push([code, id]); return code === "goodcode12"; },
    findTenant: async (id) => (tenants.has(id) ? { id: 7, shopId: 1 } : null),
    savePhoto: async (_f, size) => { if ((size ?? 0) > 5_000_000) return null; photosSaved++; return "x.jpg"; },
    deletePhoto: async (path) => { photosDeleted.push(path); },
    ownPromotions: async (tenantId) => (tenantId === 7 ? own : []),
    cancelPromotion: async (p) => { cancelled.push(p); return own.some((o) => o.id === p.id); },
    canAddPromotion: async () => hasRoom,
    createPromotion: async (p) => { saved.push(p); return saved.length > 5 ? "limit" : "ok"; },
  };
});

describe("shop search (F21)", () => {
  it("answers a shop name with its card and a button to that shop's page", async () => {
    await makeBot().handleUpdate(message("ayakkabi"));
    const [reply] = sent();
    expect(reply.payload.text).toContain("<b>Ayakkabi</b>");
    expect(reply.payload.text).toContain("10:00–22:00");
    expect(buttons(reply)).toEqual([expect.objectContaining({ url: "https://mall.example/uz/shops/ayakkabi" })]);
  });

  it("finds a shop typed in Cyrillic", async () => {
    await makeBot().handleUpdate(message("аяккаби"));
    expect(sent()[0].payload.text).toContain("Ayakkabi");
  });

  it("lists several matches as buttons and opens the chosen one", async () => {
    const bot = makeBot();
    await bot.handleUpdate(message("poyabzal"));
    expect(buttons(sent()[0]).map((b) => b.callback_data)).toEqual(["shop:2:uz", "shop:1:uz"]); // name matches first
    await bot.handleUpdate(click("shop:2:uz"));
    expect(sent()[1].payload.text).toContain("Poyabzal &lt;Plus&gt;"); // escaped, not HTML
  });

  it("says so when nothing is found", async () => {
    await makeBot().handleUpdate(message("zzzz"));
    expect(sent()[0].payload.text).toContain("topilmadi");
  });

  it("offers a shop with a similar name when the typed one is misspelled (F11)", async () => {
    await makeBot().handleUpdate(message("ayakabi"));
    expect(sent()[0].payload.text).toContain("Balki");
    expect(buttons(sent()[0])[0].callback_data).toBe("shop:1:uz");
  });

  it("finds the shop in a whole sentence, in both languages", async () => {
    const bot = makeBot();
    await bot.handleUpdate(message("Ayakkabi do'koni qayerda joylashgan?"));
    expect(sent()[0].payload.text).toContain("<b>Ayakkabi</b>");
    await bot.handleUpdate(message("Где можно купить обувь?", "ru"));
    expect(buttons(sent()[1])).toHaveLength(2);
    await bot.handleUpdate(message("muzlatgich qayerda sotiladi"));
    expect(sent()[2].payload.text).toContain("topilmadi");
    expect(buttons(sent()[2]).some((b) => b.callback_data)).toBe(false);
  });

  it("offers shops for a misspelled product, and no guess when something is found (F11)", async () => {
    const bot = makeBot();
    await bot.handleUpdate(message("poyafzal"));
    expect(sent()[0].payload.text).toContain("Balki");
    expect(buttons(sent()[0]).filter((b) => b.callback_data?.startsWith("shop:"))).toHaveLength(2);
    await bot.handleUpdate(message("poyabzal"));
    expect(sent()[1].payload.text).not.toContain("Balki");
  });

  it("does not list every shop for an emoji", async () => {
    await makeBot().handleUpdate(message("👍"));
    expect(buttons(sent()[0]).filter((b) => b.callback_data?.startsWith("shop:"))).toEqual([]);
  });
});

describe("languages (F23)", () => {
  it("picks Russian from the Telegram language and answers in Russian", async () => {
    expect(localeFromTelegram("ru")).toBe("ru");
    expect(localeFromTelegram("en")).toBe("uz");
    await makeBot().handleUpdate(message("/start", "ru"));
    expect(sent()[0].payload.text).toContain("Добро пожаловать");
  });

  it("the language button switches the menu and keeps the language in later buttons", async () => {
    const bot = makeBot();
    await bot.handleUpdate(click("lang:ru"));
    const menuButtons = buttons(sent()[0]);
    expect(sent()[0].payload.text).toContain("Добро пожаловать");
    expect(menuButtons.find((b) => b.url?.endsWith("/ru/map"))).toBeTruthy();
    expect(menuButtons.find((b) => b.callback_data === "lang:uz")).toBeTruthy();
  });
});

describe("menu (F22)", () => {
  it("writes hours, address and contact itself", async () => {
    const bot = makeBot();
    await bot.handleUpdate(click("hours:uz"));
    await bot.handleUpdate(click("addr:ru"));
    await bot.handleUpdate(click("contact:uz"));
    expect(sent()[0].payload.text).toContain("09:00–23:00");
    expect(sent()[1].payload.text).toContain("Ташкент");
    expect(sent()[2].payload.text).toContain("+998 00 000 01 00");
  });

  it("links the map and promotions to the site", async () => {
    await makeBot().handleUpdate(message("/start"));
    const urls = buttons(sent()[0]).flatMap((b) => (b.url ? [b.url] : []));
    expect(urls).toContain("https://mall.example/uz/map");
    expect(urls).toContain("https://mall.example/uz/promotions");
  });
});

describe("/privacy and /delete (N17, ZRU-547)", () => {
  it("/privacy names the law and where the data is kept", async () => {
    await makeBot().handleUpdate(message("/privacy"));
    expect(sent()[0].payload.text).toContain("ZRU-547");
    expect(sent()[0].payload.text).toContain("Frankfurt");
  });

  it("/delete with no stored data deletes nothing", async () => {
    await makeBot().handleUpdate(message("/delete"));
    expect(sent()[0].payload.text).toContain("o'chiradigan narsa yo'q");
  });

  it("/delete asks first, and removes the data only after 'yes'", async () => {
    tenants.add(42);
    const bot = makeBot();
    await bot.handleUpdate(message("/delete"));
    expect(buttons(sent()[0]).map((b) => b.callback_data)).toEqual(["del:yes:uz", "del:no:uz"]);
    expect(tenants.has(42)).toBe(true);
    await bot.handleUpdate(click("del:no:uz"));
    expect(tenants.has(42)).toBe(true);
    await bot.handleUpdate(click("del:yes:uz"));
    expect(tenants.has(42)).toBe(false);
  });
});

describe("shopkeeper invite and consent (N17)", () => {
  it("/start <code> asks for consent and saves nothing yet", async () => {
    await makeBot().handleUpdate(message("/start goodcode12"));
    expect(buttons(sent()[0]).map((b) => b.callback_data)).toEqual(["cons:y:goodcode12:uz", "cons:n:goodcode12:uz"]);
    expect(accepted).toEqual([]);
  });
  it("refusing saves nothing: the database is never called", async () => {
    await makeBot().handleUpdate(click("cons:n:goodcode12:uz"));
    expect(accepted).toEqual([]);
    expect(sent()[0].payload.text).toContain("ulanmadingiz");
  });
  it("agreeing stores the consent for this Telegram user only", async () => {
    await makeBot().handleUpdate(click("cons:y:goodcode12:uz"));
    expect(accepted).toEqual([["goodcode12", 42]]);
    expect(sent()[0].payload.text).toContain("/promo");
  });
  it("a wrong or used code is refused", async () => {
    await makeBot().handleUpdate(click("cons:y:wrongcode99:ru"));
    expect(sent()[0].payload.text).toContain("недействительна");
  });
  it("opening a used or expired link says so at once and does not ask for consent (phone test of 0.3.0)", async () => {
    await makeBot().handleUpdate(message("/start usedcode99"));
    expect(sent()).toHaveLength(1);
    expect(sent()[0].payload.text).toContain("yaroqsiz");
    expect(buttons(sent()[0])).toEqual([]);
    expect(accepted).toEqual([]);
  });
  it("a connected shopkeeper who opens a link again is told they are already connected", async () => {
    tenants.add(42);
    await makeBot().handleUpdate(message("/start usedcode99"));
    expect(sent()[0].payload.text).toContain("allaqachon");
    expect(sent()[0].payload.text).toContain("/promo");
  });
  it("a plain /start still shows the menu", async () => {
    await makeBot().handleUpdate(message("/start"));
    expect(sent()[0].payload.text).toContain("xush kelibsiz");
  });
});

describe("sending a promotion (F24)", () => {
  const promoText = "/promo\nBarcha poyabzalga 20% chegirma\n31.12.2026";
  it("only a consenting tenant may send", async () => {
    await makeBot().handleUpdate(message(promoText));
    expect(saved).toEqual([]);
    expect(sent()[0].payload.text).toContain("do'kon vakillari");
  });
  it("saves terms, end date, language and shop as pending input", async () => {
    tenants.add(42);
    await makeBot().handleUpdate(message(promoText, "ru"));
    expect(saved).toEqual([{ tenantId: 7, shopId: 1, lang: "ru", terms: "Barcha poyabzalga 20% chegirma", endsOn: "2026-12-31", imagePath: null }]);
  });
  it("rejects a bad or past date and saves nothing", async () => {
    tenants.add(42);
    const bot = makeBot();
    await bot.handleUpdate(message("/promo\nChegirma\n32.13.2026"));
    await bot.handleUpdate(message("/promo\nChegirma\n01.01.2026"));
    await bot.handleUpdate(message("/promo"));
    expect(saved).toEqual([]);
    expect(sent()).toHaveLength(3);
  });
  it("a photo with a /promo caption is stored with the promotion", async () => {
    tenants.add(42);
    const photo = (size: number) => ({ ...message("x"), message: { ...message("x").message, text: undefined, entities: undefined,
      caption: promoText, photo: [{ file_id: "f1", file_unique_id: "u", width: 1, height: 1, file_size: size }] } });
    const bot = makeBot();
    await bot.handleUpdate(photo(1000) as never);
    expect(saved[0].imagePath).toBe("x.jpg");
    await bot.handleUpdate(photo(9_000_000) as never);
    expect(saved).toHaveLength(1);
  });
});

describe("photos of promotions that are not saved (security review P1)", () => {
  const promoText = "/promo\nBarcha poyabzalga 20% chegirma\n31.12.2026";
  const photo = () => ({ ...message("x"), message: { ...message("x").message, text: undefined, entities: undefined,
    caption: promoText, photo: [{ file_id: "f1", file_unique_id: "u", width: 1, height: 1, file_size: 1000 }] } });

  it("a tenant who already has the maximum waiting never gets a photo stored", async () => {
    tenants.add(42);
    hasRoom = false;
    await makeBot().handleUpdate(photo() as never);
    expect(photosSaved).toBe(0);
    expect(saved).toEqual([]);
    expect(sent()[0].payload.text).toContain("Tekshiruvda 5 ta aksiyangiz"); // the "too many waiting" answer
  });
  it("removes the stored photo when the promotion is refused after all (two messages at once)", async () => {
    tenants.add(42);
    deps.createPromotion = async () => "limit";
    await makeBot().handleUpdate(photo() as never);
    expect(photosSaved).toBe(1);
    expect(photosDeleted).toEqual(["x.jpg"]);
  });
  it("removes the stored photo when saving the promotion fails (the error still reaches bot.catch)", async () => {
    tenants.add(42);
    deps.createPromotion = async () => { throw new Error("promotions insert failed"); };
    await expect(makeBot().handleUpdate(photo() as never)).rejects.toThrow(/promotions insert failed/);
    expect(photosDeleted).toEqual(["x.jpg"]);
  });
  it("keeps the photo when the promotion is saved", async () => {
    tenants.add(42);
    await makeBot().handleUpdate(photo() as never);
    expect(saved).toHaveLength(1);
    expect(photosDeleted).toEqual([]);
  });
});

describe("rate limit (N14)", () => {
  it("drops updates of a user who is over the limit, without any reply or save", async () => {
    allowed = false;
    tenants.add(42);
    const bot = makeBot();
    await bot.handleUpdate(message("/promo\nChegirma\n31.12.2026"));
    await bot.handleUpdate(click("cons:y:goodcode12:uz"));
    expect(calls).toEqual([]);
    expect(saved).toEqual([]);
    expect(accepted).toEqual([]);
  });
});

describe("parsePromo", () => {
  it("accepts the last line as the end date", () => {
    expect(parsePromo("a\nb\n1.2.2027", "2026-12-21")).toEqual({ terms: "a\nb", endsOn: "2027-02-01" });
  });
  it("rejects more than a year ahead and too long text", () => {
    expect(parsePromo("a\n01.01.2028", "2026-12-21")).toBe("far");
    expect(parsePromo(`${"a".repeat(1001)}\n31.12.2026`, "2026-12-21")).toBe("long");
  });
});

describe("esc", () => {
  it("escapes HTML so a shop name cannot inject markup", () => {
    expect(esc("<b>&")).toBe("&lt;b&gt;&amp;");
  });
});

describe("webhook secret", () => {
  const secret = "s".repeat(32);
  it("accepts only the exact secret", () => {
    expect(isTelegramRequest(secret, secret)).toBe(true);
    expect(isTelegramRequest("x".repeat(32), secret)).toBe(false);
    expect(isTelegramRequest(null, secret)).toBe(false);
  });
  it("is off when no (or a short) secret is configured", () => {
    expect(isTelegramRequest("short", "short")).toBe(false);
    expect(isTelegramRequest("", "")).toBe(false);
    expect(isTelegramRequest("a", undefined)).toBe(false);
  });
});

describe("the shopkeeper's own promotions (F35)", () => {
  const open: OwnPromotion[] = [
    { id: 12, terms: "Barcha <b>poyabzalga</b> 20% chegirma", endsOn: "2026-12-31", status: "approved" },
    { id: 15, terms: "👟".repeat(200), endsOn: "2027-01-10", status: "pending" },
  ];

  it("/mypromos lists them with a button to cancel each, and shows typed code as text", async () => {
    tenants.add(42);
    own = open;
    await makeBot().handleUpdate(message("/mypromos"));
    const [reply] = sent();
    expect(reply.payload.text).toContain("tasdiqlangan, 31.12.2026 gacha");
    expect(reply.payload.text).toContain("&lt;b&gt;");
    expect(reply.payload.text.isWellFormed()).toBe(true); // no emoji cut in half
    expect(buttons(reply).map((b) => b.callback_data)).toEqual(["pc:ask:12:uz", "pc:ask:15:uz"]);
  });

  it("asks first, cancels only after 'yes', as this shopkeeper and nobody else", async () => {
    tenants.add(42);
    own = open;
    const bot = makeBot();
    await bot.handleUpdate(click("pc:ask:12:uz"));
    expect(buttons(sent()[0]).map((b) => b.callback_data)).toEqual(["pc:yes:12:uz", "pc:no:12:uz"]);
    await bot.handleUpdate(click("pc:no:12:uz"));
    expect(cancelled).toEqual([]);
    await bot.handleUpdate(click("pc:yes:12:uz"));
    expect(cancelled).toEqual([{ tenantId: 7, shopId: 1, id: 12 }]);
    expect(sent()[2].payload.text).toContain("bekor qilindi");
  });

  it("refuses somebody who is not a shopkeeper, a promotion that is not theirs and a made-up number", async () => {
    own = open;
    const bot = makeBot();
    for (const data of ["pc:yes:12:uz", "pc:ask:12:uz", "mine:uz"]) await bot.handleUpdate(click(data));
    await bot.handleUpdate(message("/mypromos"));
    for (const call of sent()) expect(call.payload.text).toContain("faqat do'kon vakillari");
    expect(cancelled).toEqual([]);
    tenants.add(42);
    for (const data of ["pc:yes:99:uz", "pc:ask:99:uz", "pc:yes:abc:uz"]) await bot.handleUpdate(click(data));
    for (const call of sent().slice(4)) expect(call.payload.text).toContain("sizniki emas");
    expect(cancelled.map((c) => c.id)).toEqual([99]);
  });

  it("says that the answer will come here, with a button to the list", async () => {
    tenants.add(42);
    await makeBot().handleUpdate(message("/promo\nChegirma\n31.12.2026"));
    expect(sent()[0].payload.text).toContain("Natijasini shu yerga yozamiz");
    expect(buttons(sent()[0])[0].callback_data).toBe("mine:uz");
  });
});

describe("what staff decided, for the shopkeeper (F25)", () => {
  const promo = { terms: "20% <chegirma>", endsOn: "2026-12-31", reason: "Rasm & sana xato" };
  const say = (notice: Notice, lang: "uz" | "ru" = "uz", endsOn = promo.endsOn) =>
    noticeReply(notice, { ...promo, endsOn }, lang, "https://mall.example", "2026-12-26");

  it("says the decision, which promotion, and the reason of a refusal", () => {
    expect(say("approved").text).toContain("tasdiqlandi. 31.12.2026 gacha");
    expect(say("rejected").text).toContain("Sababi: Rasm &amp; sana xato");
    expect(say("rejected", "ru").text).toContain("отклонена");
    expect(say("stopped").text).toContain("to'xtatildi");
    expect(say("restored", "ru").text).toContain("снова на сайте");
    for (const notice of ["approved", "rejected", "stopped", "restored"] as const) expect(say(notice).text).toContain("20% &lt;chegirma&gt;");
  });
  it("does not promise the site when the promotion has already ended", () => {
    expect(say("approved", "uz", "2026-12-25").text).toContain("saytda ko'rinmaydi");
    expect(say("approved", "uz", "2026-12-25").rows).toEqual([]);
  });
});
