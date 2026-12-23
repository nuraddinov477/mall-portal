"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SectionLinks } from "@/components/SectionLinks";
import { ShopList } from "@/components/ShopList";
import { track } from "@/components/Track";
import type { Category, Floor, Shop } from "@/lib/catalog";
import type { Locale } from "@/lib/format";
import { buildIndex, searchShops } from "@/lib/search";
import { searchKey } from "@/lib/track";

// Search on the phone itself (F6, F7): the 12 shops are already in the page,
// so results change while typing and no request goes to the server.
export function ShopSearch({
  shops,
  categories,
  floors,
}: {
  shops: Shop[];
  categories: Category[];
  floors: Floor[];
}) {
  const t = useTranslations("Shops");
  const locale = useLocale() as Locale;
  const [query, setQuery] = useState(useSearchParams().get("q") ?? "");
  const index = useMemo(() => buildIndex(shops, categories), [shops, categories]);
  const results = searchShops(index, query);

  // Counts a search (F31) once the visitor stops typing for 1.5 s, or leaves before that.
  // Only the matched shop or section is sent, never the text (lib/track.ts).
  const pending = useRef<string | null>(null);
  const counted = useRef<string | null>(null);
  const countPending = useCallback(() => {
    const key = pending.current;
    pending.current = null;
    if (!key || key === counted.current) return;
    counted.current = key;
    track("search", key);
  }, []);
  useEffect(() => {
    pending.current = searchKey(query, index, categories);
    const timer = setTimeout(countPending, 1500);
    return () => clearTimeout(timer);
  }, [query, index, categories, countPending]);
  useEffect(() => countPending, [countPending]);

  function change(value: string) {
    setQuery(value);
    // Keep ?q= in the address, so Back and a shared link show the same results.
    const url = value.trim() ? `?q=${encodeURIComponent(value)}` : window.location.pathname;
    window.history.replaceState(null, "", url);
  }

  return (
    <div className="flex flex-col gap-4">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="shop-search" className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id="shop-search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(e) => change(e.target.value)}
          placeholder={t("searchLabel")}
          className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-brand-700 focus:ring-2 focus:ring-brand-700/20"
        />
      </form>
      {results.length > 0 ? (
        <>
          <p className="text-sm text-stone-500" aria-live="polite">
            {t("found", { count: results.length })}
          </p>
          <ShopList shops={results} floors={floors} />
        </>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl bg-white p-4" aria-live="polite">
          <p className="text-base">{t("notFound", { query: query.trim() })}</p>
          <SectionLinks categories={categories} locale={locale} />
        </div>
      )}
    </div>
  );
}
