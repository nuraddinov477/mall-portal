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
// then the rest by name. An empty query returns every shop; one without a single letter or
// number, such as an emoji, finds none.
export function searchShops(index: SearchIndex, query: string): Shop[] {
  const words = fold(query).split(" ").filter(Boolean);
  if (words.length === 0 && query.trim()) return [];
  const hits = index.filter((entry) => words.every((w) => entry.text.includes(w)));
  const rank = (entry: SearchIndex[number]) =>
    words.length === 0 ? 0 : words.every((w) => entry.name.includes(w)) ? 0 : 1;
  return hits
    .sort((a, b) => rank(a) - rank(b) || a.shop.name.localeCompare(b.shop.name))
    .map((entry) => entry.shop);
}

// How many letters to add, drop, change or swap with a neighbour to turn a into b.
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (same ? 0 : 1));
      if (!same && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

const MAX_SIMILAR = 3;

// Shops with a name like the typed one (F11), closest first. Only for a search that found
// nothing, and shown as a guess. A long word may have 2 mistakes, a short one 1; up to 3
// letters none, because there almost every word is one letter away from another.
export function similarShops(index: SearchIndex, query: string): Shop[] {
  const words = fold(query).split(" ").filter(Boolean);
  if (words.length === 0 || query.length > 60 || searchShops(index, query).length > 0) return [];
  const near = index.flatMap(({ shop, name, text }) => {
    let mistakes = 0;
    for (const word of words) {
      if (text.includes(word)) continue;
      const allowed = word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
      const best = Math.min(...name.split(" ").map((part) => editDistance(word, part)));
      if (best > allowed) return [];
      mistakes += best;
    }
    return [{ shop, mistakes }];
  });
  return near
    .sort((a, b) => a.mistakes - b.mistakes || a.shop.name.localeCompare(b.shop.name))
    .slice(0, MAX_SIMILAR)
    .map((entry) => entry.shop);
}

// The floor filter (F8): null keeps every floor.
export function onFloor(shops: Shop[], floorId: number | null): Shop[] {
  return floorId === null ? shops : shops.filter((s) => s.floor_id === floorId);
}
