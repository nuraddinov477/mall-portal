import { getTranslations } from "next-intl/server";

// What the symbols on the floor plans mean (they are drawn in public/maps).
export async function MapLegend() {
  const t = await getTranslations("Map");
  const items = [
    ["WC", t("legendWc")],
    ["⇅", t("legendEscalator")],
    ["▲▼", t("legendLift")],
    ["▲", t("legendEntrance")],
  ];
  return (
    <section aria-labelledby="legend-title" className="rounded-2xl bg-white p-4 text-sm shadow-sm">
      <h2 id="legend-title" className="mb-2 font-medium text-stone-500">
        {t("legendTitle")}
      </h2>
      <ul className="grid grid-cols-2 gap-2 big-text:grid-cols-1">
        {items.map(([symbol, label]) => (
          <li key={label} className="flex items-center gap-2">
            <span className="inline-flex h-6 min-w-8 items-center justify-center rounded bg-sky-100 px-1 font-symbol text-xs text-sky-700">
              {symbol}
            </span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
