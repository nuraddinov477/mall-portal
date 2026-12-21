/* eslint-disable @typescript-eslint/no-explicit-any -- Telegram payloads are inspected loosely in tests */
// Tests for the Telegram bot (F21–F23, N17). They run the real bot against a
// fake Telegram (every outgoing call is captured) and a small fixed catalog,
// so they protect what a customer is told: shop card, both languages, a button
// that opens the right page, and that /delete removes only the caller's data.
import { beforeEach, describe, expect, it } from "vitest";
import type { Catalog } from "@/lib/catalog";
import { createBot, type BotDeps } from "@/bot";
import { esc, localeFromTelegram } from "@/bot/replies";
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
    entities: text.startsWith("/") ? [{ type: "bot_command" as const, offset: 0, length: text.length }] : undefined },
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
  deps = {
    site: "https://mall.example",
    getCatalog: async () => catalog,
    hasTenantData: async (id) => tenants.has(id),
    deleteTenantData: async (id) => (tenants.delete(id) ? 1 : 0),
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
