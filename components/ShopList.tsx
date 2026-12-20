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
            className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 aria-pressed:border-teal-700 aria-pressed:bg-teal-700 aria-pressed:text-white"
          >
            {option.label}
          </button>
        ))}
      </div>
      {visible.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {visible.map((shop) => (
            <li key={shop.id}>
              <ShopCard shop={shop} floor={floorById.get(shop.floor_id)} locale={locale} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-white p-4 text-sm text-zinc-600">{t("emptyFloor")}</p>
      )}
    </div>
  );
}
