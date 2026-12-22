// Anonymous counters (F31, F32), the part shared by the browser, the server and the tests.
import type { Category } from "@/lib/catalog";
import { fold, type SearchIndex, searchShops } from "@/lib/search";

export const METRICS = ["visit", "qr", "search", "shop", "contact", "promotion"] as const;
export type Metric = (typeof METRICS)[number];
export type TrackEvent = { metric: Metric; key: string };

// Checks the body of POST /api/track; null when it is not an event. Whether the key exists
// (a real shop, a real QR code) is checked in the database (track_event).
export function parseTrackEvent(body: string): TrackEvent | null {
  if (body.length > 300) return null;
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const { metric, key } = data as Record<string, unknown>;
  if (!METRICS.includes(metric as Metric)) return null;
  if (typeof key !== "string" || !/^[a-z0-9:-]{0,100}$/.test(key)) return null;
  return { metric: metric as Metric, key };
}

// What a search is counted as. The typed text never leaves the phone, because people may type a
// name or a phone number (N16): only the section or shop it matched, "found" when it matched
// by a keyword, or "none". Null when there is too little text to mean anything.
export function searchKey(query: string, index: SearchIndex, categories: Category[]): string | null {
  const words = fold(query).split(" ").filter(Boolean);
  if (words.join("").length < 2) return null;
  const hasAll = (text: string) => words.every((word) => text.includes(word));
  // A section needs whole beginnings of words: "la" is not a search for "Ayollar".
  const section = categories.find((c) => {
    const name = ` ${fold(`${c.name_uz} ${c.name_ru}`)}`;
    return words.every((word) => name.includes(` ${word}`));
  });
  if (section) return `section:${section.slug}`;
  const [first] = searchShops(index, query);
  if (!first) return "none";
  const byName = index.some((entry) => entry.shop.id === first.id && hasAll(entry.name));
  return byName ? `shop:${first.slug}` : "found";
}
