"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";

// Floor switch (F12). Every floor is already rendered; switching only shows another one.
export function FloorTabs({
  tabs,
  initial = 0,
}: {
  tabs: { key: number; label: string; content: ReactNode }[];
  initial?: number;
}) {
  const t = useTranslations("Map");
  const [active, setActive] = useState(initial);
  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label={t("floorsLabel")} className="flex gap-2 big-text:flex-wrap">
        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`floor-tab-${tab.key}`}
            aria-controls={`floor-panel-${tab.key}`}
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 aria-selected:border-brand-700 aria-selected:bg-brand-700 aria-selected:text-white"
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={`floor-panel-${tab.key}`}
          aria-labelledby={`floor-tab-${tab.key}`}
          hidden={i !== active}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
