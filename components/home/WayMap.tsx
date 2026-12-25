"use client";

import { useTranslations } from "next-intl";
import { type MouseEvent, useId, useState } from "react";
import { useLit } from "@/components/home/Reveal";
import { Link } from "@/i18n/navigation";
import type { FloorPlan } from "@/lib/floorplan";
import type { Route } from "@/lib/route";

export type WayPlace = {
  id: string; x: number; y: number; width: number; height: number;
  shop: { slug: string; name: string; lines: string[]; route: Route | null } | null;
};
export type WayFloor = { id: number; name: string; viewBox: string; start: FloorPlan["start"]; places: WayPlace[] };

// The map on the home page: press a shop and the way to it is drawn from the entrance, or from
// the escalator upstairs. The places come from public/maps, the shops from the database.
// Without JavaScript all floors are shown and a shop opens its page.
export function WayMap({ floors, initial }: { floors: WayFloor[]; initial: Record<number, string> }) {
  const t = useTranslations("HomePage");
  const id = useId();
  const { ref, lit } = useLit<HTMLDivElement>();
  const [floorId, setFloorId] = useState(floors[0]?.id);
  const [chosen, setChosen] = useState(initial);
  const floor = floors.find((f) => f.id === floorId);
  const shop = floor?.places.find((p) => p.shop?.slug === chosen[floor.id])?.shop;

  function choose(event: MouseEvent, slug: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setChosen({ ...chosen, [floorId]: slug });
  }

  return (
    <div ref={ref} data-lit={lit} data-way className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-9 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-14 lg:py-16">
      <div>
        <h2 className="text-2xl tracking-tight lg:text-[2rem]">{t("mapButton")}</h2>
        <p className="mt-2 text-brand-100">{t("wayHint")}</p>
        {floors.length > 1 && (
          <div role="group" aria-label={t("wayFloors")} className="way-tabs mt-5 flex flex-wrap gap-2">
            {floors.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.id === floorId}
                aria-controls={`${id}-${f.id}`}
                onClick={() => setFloorId(f.id)}
                className="rounded-full border border-brand-300 px-4 py-2 text-sm font-semibold aria-pressed:border-background aria-pressed:bg-background aria-pressed:text-brand-900"
              >
                {f.name}
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite" className="mt-5 min-h-14 text-lg">
          {shop && floor && (
            <>
              <Link href={`/shops/${shop.slug}`} className="font-semibold underline underline-offset-4">{shop.name}</Link>
              {", "}{floor.name}
              {floor.start && <span className="block text-sm text-brand-100">{t(floor.start.kind === "entrance" ? "wayFromEntrance" : "wayFromEscalator")}</span>}
            </>
          )}
        </p>
        <Link href="/map" className="mt-3 inline-block rounded-full bg-background px-6 py-3 font-semibold text-brand-900 hover:bg-white">
          {t("mapOpen")}
        </Link>
      </div>
      <div>
        {floors.map((f) => {
          const target = f.places.find((p) => p.shop && p.shop.slug === chosen[f.id])?.shop;
          return (
            <div key={f.id} id={`${id}-${f.id}`} className={`way-floor ${f.id === floorId ? "" : "way-off"}`}>
              <svg viewBox={f.viewBox} role="group" aria-label={f.name} className="block h-auto w-full">
                <rect x="10" y="10" width="380" height="280" rx="8" className="way-walls" />
                {f.start && (
                  <g aria-hidden className="way-start">
                    {f.start.kind === "escalator"
                      ? <><rect x={f.start.x - 22} y={f.start.top} width="44" height={f.start.bottom - f.start.top} rx="3" /><text x={f.start.x} y={(f.start.top + f.start.bottom) / 2 + 4} className="font-symbol">⇅</text></>
                      : <text x={f.start.x + 6} y={f.start.bottom - 8} style={{ textAnchor: "start" }}>{t("wayIn")}</text>}
                  </g>
                )}
                {f.places.map((p, i) => {
                  const on = p.shop !== null && p.shop.slug === target?.slug;
                  const box = <rect x={p.x} y={p.y} width={p.width} height={p.height} rx="3" />;
                  if (!p.shop) return <g key={p.id} className="way-empty">{box}</g>;
                  const { slug, name, lines } = p.shop;
                  return (
                    <Link
                      key={p.id}
                      href={`/shops/${slug}`}
                      aria-label={name}
                      aria-current={on ? "true" : undefined}
                      onClick={(e) => choose(e, slug)}
                      className="way-shop"
                      style={{ transitionDelay: lit === "yes" ? undefined : `${i * 60}ms` }}
                    >
                      {box}
                      {lines.map((line, k) => (
                        <text key={k} x={p.x + p.width / 2} y={p.y + p.height / 2 + 4 + (k - (lines.length - 1) / 2) * 15}>{line}</text>
                      ))}
                    </Link>
                  );
                })}
                {target?.route && (
                  <g key={target.slug} aria-hidden className="way-route">
                    <path d={target.route.d} pathLength={1} />
                    <g className="way-pin" transform={`translate(${target.route.x} ${target.route.y})`}><g><circle r="7" /><circle r="2.6" /></g></g>
                  </g>
                )}
              </svg>
            </div>
          );
        })}
      </div>
      <noscript><style>{".way-off{display:block!important;margin-top:1.5rem}.way-tabs{display:none!important}"}</style></noscript>
    </div>
  );
}
