import type { Category, Shop } from "@/lib/catalog";

// Uzbek and Russian Cyrillic to one Latin spelling. Both sides of a search
// (what the visitor types and what a shop is called) go through fold(),
// so "оёқ кийим", "oyoq kiyim" and "OYOQ KIYIM" compare as the same text (F7).
const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i",
  й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "",
  э: "e", ю: "yu", я: "ya", ў: "o", қ: "k", ғ: "g", ҳ: "h",
};

export function fold(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[\u0400-\u04ff]/g, (ch) => CYRILLIC[ch] ?? ch)
      // o', g' and their look-alikes (ʻ ’ ‘ ` ʼ) lose the mark: "ko‘ylak" = "koylak".
      .replace(/['ʻʼ’‘`]/g, "")
      // Letters Russian speakers type differently: қ/q -> k, х/x -> h.
      .replace(/q/g, "k")
      .replace(/x/g, "h")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
  );
}

export type SearchIndex = { shop: Shop; name: string; text: string }[];

// What a shop can be found by: its name in both alphabets, keywords,
// and the names of its sections in both languages (F6, F9).
export function buildIndex(shops: Shop[], categories: Category[]): SearchIndex {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return shops.map((shop) => {
    const sections = shop.category_ids.flatMap((id) => {
      const c = byId.get(id);
      return c ? [c.name_uz, c.name_ru] : [];
    });
    const name = fold(`${shop.name} ${shop.name_alt ?? ""}`);
    return { shop, name, text: [name, fold(shop.keywords.join(" ")), fold(sections.join(" "))].join(" ") };
  });
}

// Every word of the query must appear somewhere. Name matches come first,
// then the rest by name. An empty query returns every shop.
export function searchShops(index: SearchIndex, query: string): Shop[] {
  const words = fold(query).split(" ").filter(Boolean);
  const hits = index.filter((entry) => words.every((w) => entry.text.includes(w)));
  const rank = (entry: SearchIndex[number]) =>
    words.length === 0 ? 0 : words.every((w) => entry.name.includes(w)) ? 0 : 1;
  return hits
    .sort((a, b) => rank(a) - rank(b) || a.shop.name.localeCompare(b.shop.name))
    .map((entry) => entry.shop);
}

// The floor filter (F8): null keeps every floor.
export function onFloor(shops: Shop[], floorId: number | null): Shop[] {
  return floorId === null ? shops : shops.filter((s) => s.floor_id === floorId);
}
