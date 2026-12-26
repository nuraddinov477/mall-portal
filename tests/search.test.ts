// Search tests (F6-F9). They run on the real demo data from supabase/seed.sql,
// loaded into PGlite, so a change to the seed or to the search shows up here.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { Category, Shop } from "@/lib/catalog";
import { buildIndex, editDistance, fold, onFloor, type SearchIndex, searchSentence, searchShops, similarShops } from "@/lib/search";
import { createTestDb } from "./db/test-db";

let shops: Shop[];
let index: SearchIndex;

beforeAll(async () => {
  const db = await createTestDb();
  await db.exec(readFileSync(new URL("../supabase/seed.sql", import.meta.url), "utf8"));
  const categories = (await db.query<Category>("select * from public.categories")).rows;
  shops = (
    await db.query<Shop>(`
      select s.*, coalesce(array_agg(sc.category_id) filter (where sc.category_id is not null), '{}') as category_ids
      from public.shops s left join public.shop_categories sc on sc.shop_id = s.id
      group by s.id
    `)
  ).rows.map((s) => ({ ...s, id: Number(s.id), floor_id: Number(s.floor_id), category_ids: s.category_ids.map(Number) }));
  index = buildIndex(shops, categories.map((c) => ({ ...c, id: Number(c.id) })));
  await db.close();
});

const slugs = (query: string) => searchShops(index, query).map((s) => s.slug).sort();

describe("fold", () => {
  it("spells Uzbek Cyrillic, Latin and capital letters the same way", () => {
    expect(fold("Оёқ кийим")).toBe(fold("oyoq kiyim"));
    expect(fold("ҚАДАМ")).toBe(fold("qadam"));
  });

  it("ignores the o' and g' marks in every common form", () => {
    expect(fold("ko‘ylak")).toBe("koylak");
    expect(fold("ko'ylak")).toBe("koylak");
    expect(fold("koʻylak")).toBe("koylak");
    expect(fold("кўйлак")).toBe("koylak");
  });
});

describe("searchShops", () => {
  it("finds a shop by its name (F6)", () => {
    expect(slugs("gentleman")).toEqual(["gentleman"]);
  });

  it("finds a shop by its name typed in the other alphabet (F7)", () => {
    expect(slugs("кадам")).toEqual(["qadam"]);
    expect(slugs("Мода")).toEqual(["moda-line"]);
  });

  it('finds the same shops for "oyoq kiyim", "оёқ кийим" and "обувь" (F7)', () => {
    const expected = ["kids-step", "qadam", "sport-pro"];
    expect(slugs("oyoq kiyim")).toEqual(expected);
    expect(slugs("оёқ кийим")).toEqual(expected);
    expect(slugs("обувь")).toEqual(expected);
  });

  it("finds shops by a keyword in Uzbek or Russian (F6)", () => {
    expect(slugs("atir")).toEqual(["atir-olami"]);
    expect(slugs("духи")).toEqual(["atir-olami"]);
    expect(slugs("krossovka")).toEqual(["kids-step", "qadam", "sport-pro"]);
  });

  it("finds a shop in each of its sections (F9)", () => {
    expect(slugs("bolalar")).toContain("kids-step");
    expect(slugs("oyoq kiyim")).toContain("kids-step");
  });

  it("puts name matches before keyword matches", () => {
    // "Kofe Burchak" is named "kofe"; no other shop is.
    expect(searchShops(index, "kofe")[0].slug).toBe("kofe-burchak");
  });

  it("returns every shop for an empty query and none for nonsense", () => {
    expect(slugs("   ")).toHaveLength(12);
    expect(slugs("qwerty12345")).toEqual([]);
  });
});

describe("similarShops (F11)", () => {
  const similar = (query: string) => similarShops(index, query).map((s) => s.slug);

  it("counts a missing, extra, wrong or swapped letter as one mistake", () => {
    expect(["zarra", "zra", "zera", "zaar", "zara"].map((w) => editDistance(w, "zara"))).toEqual([1, 1, 1, 1, 0]);
  });
  it("suggests the shop when its name is misspelled, in either alphabet", () => {
    for (const typed of ["qaddam", "qadm", "Каддам", "qadma"]) expect(similar(typed), typed).toEqual(["qadam"]);
    expect(similar("gentelman")).toEqual(["gentleman"]);
    expect(similar("Джентелмен")).toEqual(["gentleman"]);
    expect(similar("modda line")).toEqual(["moda-line"]);
  });
  it("suggests shops for a misspelled product or section, in either alphabet", () => {
    const shoes = ["kids-step", "qadam", "sport-pro"];
    for (const typed of ["krasofka", "krosovka", "красовки"]) expect(similar(typed).sort(), typed).toEqual(shoes);
    expect(similar("poyafzal")).toEqual(["qadam"]);
    expect(similar("абувь").sort()).toEqual(shoes);
    expect(similar("kasmetika").sort()).toEqual(["atir-olami", "gul-kosmetik"]); // both are in that section
    expect(similar("telfon")).toEqual(["telefon-markaz"]);
    // "kiyim" is found in what the shops sell, so its misspelling offers clothes too, five at most.
    expect(slugs("kiyim")).toEqual(expect.arrayContaining(["moda-line", "gentleman"]));
    expect(similar("kiyimm")).toHaveLength(5);
    expect(similar("kiyimm")).toEqual(expect.arrayContaining(["moda-line", "gentleman"]));
  });
  it("offers only the closest shops, and none for goods the mall does not sell", () => {
    for (const typed of ["muzlatgich", "televizor", "mebel", "dorixona", "gilam", "velosiped", "аптека", "мебель", "холодильник", "хлеб", "sut", "non", "bank", "soat"])
      expect(similar(typed), typed).toEqual([]);
  });
  it("never offers a guess when something was found", () => {
    for (const { shop, text } of index)
      for (const word of [shop.name, ...text.split(" ")]) expect(similar(word), word).toEqual([]);
  });
  it("suggests nothing for a found name, a very short word, nonsense or an emoji", () => {
    for (const typed of ["qadam", "oyoq kiyim", "zzz", "qwerty12345", "😀", ""]) expect(similar(typed), typed).toEqual([]);
  });
  it("a search with no letters finds no shop instead of all of them", () => {
    expect(searchShops(index, "😀")).toEqual([]);
    expect(searchShops(index, "...")).toEqual([]);
  });
});

describe("searchSentence (F21)", () => {
  const hits = (sentence: string) => searchSentence(index, sentence).hits.map((s) => s.slug).sort();
  const guesses = (sentence: string) => searchSentence(index, sentence).guesses.map((s) => s.slug).sort();
  const shoes = ["kids-step", "qadam", "sport-pro"];

  it("finds the product in a question, with Uzbek and Russian endings", () => {
    for (const asked of ["krossovka qayerda sotiladi", "Salom! Menga qizil krossovkani qayerdan olsam bo'ladi?", "кроссовка қаерда сотилади", "где купить кроссовок", "хочу купить кроссовки"])
      expect(hits(asked), asked).toEqual(shoes);
    expect(hits("bolalarga kitoblar bormi")).toEqual(["kitob-uyi"]);
    expect(hits("подскажите, где продают книгу")).toEqual(["kitob-uyi"]);
    expect(hits("telefonga chexol kerak edi")).toEqual(["telefon-markaz"]);
  });
  it("finds a shop by its name in a question", () => {
    expect(hits("Qadam do'koni nechanchi qavatda?")).toEqual(["qadam"]);
    expect(hits("Как пройти в Джентльмен")).toEqual(["gentleman"]);
    expect(hits("Telefon Markaz qayerda")).toEqual(["telefon-markaz"]);
  });
  it("the shop that has more of the words wins", () => {
    expect(hits("bolalar uchun o'yinchoq qayerda bor")).toEqual(["kichkintoy"]);
  });
  it("finds nothing for goods the mall does not have, and for talk", () => {
    for (const asked of ["muzlatgich qayerda sotiladi", "dorixona bormi bu yerda", "где купить мебель", "марказда банкомат борми", "bu marketda gilam sotiladimi",
      "salom qandaysiz", "rahmat katta", "спасибо большое", "сколько стоит парковка", "ish vaqtingiz qanday", "soat nechagacha ishlaysizlar", "hojatxona qayerda", "где туалет", "avtoturargoh bormi"])
      expect(searchSentence(index, asked), asked).toEqual({ hits: [], guesses: [] });
  });
  it("guesses only for a misspelled word, and only when nothing was found", () => {
    expect(guesses("krasofka qayerda sotiladi")).toEqual(shoes);
    expect(guesses("krossovka qayerda sotiladi")).toEqual([]);
  });
});

describe("onFloor (F8)", () => {
  it("keeps only the shops of the chosen floor, or all of them", () => {
    const floor2 = shops.find((s) => s.slug === "sport-pro")!.floor_id;
    const result = onFloor(shops, floor2);
    expect(result).toHaveLength(6);
    expect(result.every((s) => s.floor_id === floor2)).toBe(true);
    expect(onFloor(shops, null)).toHaveLength(12);
  });
});
