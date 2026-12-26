"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ShopCard } from "@/components/ShopCard";
import type { Floor, Shop } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";
import { onFloor } from "@/lib/search";

// A shop list with the floor filter (F8). The filter lives in the page,
// so choosing a floor needs no new request.
export function ShopList({ shops, floors }: { shops: Shop[]; floors: Floor[] }) {
  const t = useTranslations("Shops");
  const locale = useLocale() as Locale;
  const [floorId, setFloorId] = useState<number | null>(null);
  const visible = onFloor(shops, floorId);
  const floorById = new Map(floors.map((f) => [f.id, f]));
  const options: { id: number | null; label: string }[] = [
    { id: null, label: t("allFloors") },
    ...floors.map((f) => ({ id: f.id, label: pick(locale, f.name_uz, f.name_ru) })),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={t("floorFilterLabel")} className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id ?? "all"}
            type="button"
            aria-pressed={floorId === option.id}
            onClick={() => setFloorId(option.id)}
            className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white"
          >
            {option.label}
          </button>
        ))}
      </div>
      {visible.length > 0 ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 lg:gap-3">
          {visible.map((shop) => (
            <li key={shop.id} className="min-w-0">
              <ShopCard shop={shop} floor={floorById.get(shop.floor_id)} locale={locale} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-white p-4 text-sm text-stone-600">{t("emptyFloor")}</p>
      )}
    </div>
  );
}
