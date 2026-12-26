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

// What a shop can be found by: its name in both alphabets, keywords, the names of its sections
// and "what it sells" in both languages (F6, F9). Without the last one "kiyim" (clothes) found
// the shoe shops, but not the shops that sell clothes.
export function buildIndex(shops: Shop[], categories: Category[]): SearchIndex {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return shops.map((shop) => {
    const sections = shop.category_ids.flatMap((id) => {
      const c = byId.get(id);
      return c ? [c.name_uz, c.name_ru] : [];
    });
    const name = fold(`${shop.name} ${shop.name_alt ?? ""}`);
    return { shop, name, text: [name, fold(shop.keywords.join(" ")), fold(sections.join(" ")), fold(`${shop.description_uz ?? ""} ${shop.description_ru ?? ""}`)].join(" ") };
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

// One spelling for what sounds the same: "krasofka" and "krossovka", "абувь" and "обувь".
// a and o without stress, v and f, and double letters are what people mix up most.
const sound = (word: string) => word.replace(/o/g, "a").replace(/v/g, "f").replace(/(.)\1+/g, "$1");

// Mistakes between a typed word and a known one. Words that only sound the same differ by one.
const mistakesIn = (typed: string, known: string) => Math.min(editDistance(typed, known), editDistance(sound(typed), sound(known)) + 1);

const MAX_SIMILAR = 5;

// Shops for a misspelled name, product or section (F11). Only for a search that found nothing,
// and shown as a guess. A long word may have 2 mistakes, a short one 1; up to 3 letters none,
// because there almost every word is one letter away from another. Only the closest shops are
// shown: a wrong guess misleads more than a missing one. A name comes before a product.
export function similarShops(index: SearchIndex, query: string): Shop[] {
  const words = fold(query).split(" ").filter(Boolean);
  if (words.length === 0 || query.length > 60 || searchShops(index, query).length > 0) return [];
  const near = index.flatMap(({ shop, name, text }) => {
    const names = new Set(name.split(" "));
    const known = [...new Set(text.split(" "))];
    let mistakes = 0;
    let product = 0;
    for (const word of words) {
      if (text.includes(word)) continue;
      const allowed = word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
      if (allowed === 0) return [];
      const options = known.map((part) => ({ part, by: mistakesIn(word, part) }));
      const best = Math.min(...options.map((n) => n.by));
      if (best > allowed) return [];
      mistakes += best;
      if (!options.some((n) => n.by === best && names.has(n.part))) product = 1;
    }
    return [{ shop, mistakes, product }];
  });
  const fewest = Math.min(...near.map((n) => n.mistakes));
  return near
    .filter((n) => n.mistakes === fewest)
    .sort((a, b) => a.product - b.product || a.shop.name.localeCompare(b.shop.name))
    .slice(0, MAX_SIMILAR)
    .map((entry) => entry.shop);
}

// Words of a question that say nothing about what is looked for. The words for shop, mall and
// floor are here too, or "is there a book in this mall" would find "Telefon Markaz".
const FILLER = new Set(fold(`
  qayerda qayer qayerdan qayerga qayerdaligi qani qaysi qanday qanaqa qancha necha nechta nechanchi nechinchi nima nimalar kim
  sotiladi sotiladigan sotadi sotadigan sotasiz sotasizlar sotishadi sotuvda sotib olish olsa olsam olaman olamiz olmoqchi olmoqchiman
  bor bormi bormikan yoq yoqmi kerak kerakmi edi ekan men menga meni mening siz sizda sizga sizlarda biz bizga bizda
  topish topsam topaman topiladi topib topa boladi boladimi bolsa mumkin mumkinmi iltimos salom assalomu alaykum rahmat
  va yoki ham bilan uchun katta kattaroq kichik eng yaxshi zor arzon qimmat yangi dokon dokoni dokonlar dokonlari dokonda dokondan dokoningiz
  magazin magazini magazinlar magazinda markaz markazi markazda markazingizda savdo bolim bolimi bolimda qavat qavati qavatda
  shu bu osha yerda joy joyi joyda joylashgan korsat korsating aytib ayting yordam bering bervoring xohlayman istayman
  izlayapman izlayman qidiryapman qidirayapman qidirayotgan ishlaydi ishlaydimi ochiq ochiqmi hozir bugun narx narxi narxlari
  где купить куплю можно ли есть у вас нас мне меня нужен нужна нужны нужно найти продается продаётся продаются продают продаете
  магазин магазины магазина магазине магазинах отдел какой какая какие каком какого в на и или для с по за из хочу хотел хотела
  ищу подскажите скажите пожалуйста здравствуйте привет добрый день вечер как пройти попасть находится находятся расположен
  этаж этаже торговый торговом центр центре тц сколько стоит стоят цена дешево там тут здесь что это сейчас работает новый
`).split(" "));

// Endings that Uzbek and Russian add to a word: "krossovka-ni", "kiyim-lar-i", "кроссов-ок", "книг-у".
const ENDING = /^(lar)?(im|ing|i|si|imiz|ingiz)?(ni|ning|ga|da|dan|ka)?(mi|chi)?$|^(a|u|e|o|ya|yu|ye|ey|oy|oe|om|em|am|ami|yam|yami|ah|yah|ov|ev|ok|ek|ka|ki|ku|ke|koy|kami|kah|iy|ie|aya|uyu|ih)$/;

// The same word with another ending. Four letters in common at least, so "dorixona" is not "dorilar"
// of something else and "market" is not "markaz".
function sameWord(typed: string, known: string): boolean {
  if (typed === known) return true;
  if (typed.length < 4 || known.length < 4) return false;
  if (known.startsWith(typed)) return true;
  let same = 0;
  while (same < typed.length && typed[same] === known[same]) same++;
  return same >= 4 && ENDING.test(typed.slice(same)) && ENDING.test(known.slice(same));
}

// A whole sentence, as people write to the bot: "krossovka qayerda sotiladi" (F21). An ordinary
// search comes first. Then the words that some shop is found by are kept and the rest of the
// sentence is left out; the shops with the most of these words win. guesses: only when nothing was found
// (F11), for a misspelled word of the sentence.
export function searchSentence(index: SearchIndex, query: string): { hits: Shop[]; guesses: Shop[] } {
  const found = searchShops(index, query);
  if (found.length > 0) return { hits: found, guesses: [] };
  const words = [...new Set(fold(query).split(" "))].filter((w) => w.length >= 3 && !FILLER.has(w));
  const scored = index.map(({ shop, name, text }) => {
    const known = text.split(" ").filter((k) => !FILLER.has(k));
    const names = name.split(" ");
    const count = (list: string[]) => words.filter((w) => list.some((k) => sameWord(w, k))).length;
    return { shop, matched: count(known), named: count(names) };
  });
  const most = Math.max(0, ...scored.map((s) => s.matched));
  if (most > 0) {
    const hits = scored.filter((s) => s.matched === most)
      .sort((a, b) => b.named - a.named || a.shop.name.localeCompare(b.shop.name));
    return { hits: hits.map((s) => s.shop), guesses: [] };
  }
  const whole = similarShops(index, query);
  const guesses = whole.length > 0 ? whole : words.filter((w) => w.length >= 5).flatMap((w) => similarShops(index, w));
  return { hits: [], guesses: [...new Set(guesses)].slice(0, MAX_SIMILAR) };
}

// The floor filter (F8): null keeps every floor.
export function onFloor(shops: Shop[], floorId: number | null): Shop[] {
  return floorId === null ? shops : shops.filter((s) => s.floor_id === floorId);
}
