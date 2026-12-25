"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SectionLinks } from "@/components/SectionLinks";
import { PageTop } from "@/components/PageTop";
import { ShopCard } from "@/components/ShopCard";
import { ShopList } from "@/components/ShopList";
import { track } from "@/components/Track";
import type { Category, Floor, Shop } from "@/lib/catalog";
import type { Locale } from "@/lib/format";
import { buildIndex, searchShops, similarShops } from "@/lib/search";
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
  const similar = similarShops(index, query);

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
    <>
      <PageTop title={t("searchTitle")}>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-3 lg:mt-5">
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
          className="w-full rounded-full bg-white px-5 py-3 text-base text-foreground outline-none placeholder:text-muted focus:ring-2 focus:ring-promo lg:max-w-xl"
        />
      </form>
      </PageTop>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 lg:py-8">
      {results.length > 0 ? (
        <>
          <p className="text-sm text-muted" aria-live="polite">
            {t("found", { count: results.length })}
          </p>
          <ShopList shops={results} floors={floors} />
        </>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl bg-white p-4" aria-live="polite">
          <p className="text-base">{t(similar.length > 0 ? "notFoundSimilar" : "notFound", { query: query.trim() })}</p>
          {similar.length > 0 && (
            <ul data-similar className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">
              {similar.map((shop) => (
                <li key={shop.id}>
                  <ShopCard shop={shop} floor={floors.find((f) => f.id === shop.floor_id)} locale={locale} />
                </li>
              ))}
            </ul>
          )}
          <SectionLinks categories={categories} locale={locale} />
        </div>
      )}
      </div>
    </>
  );
}
