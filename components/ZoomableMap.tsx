"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { TransformComponent, TransformWrapper, useControls } from "react-zoom-pan-pinch";

function Controls({ start }: { start?: ReactNode }) {
  const t = useTranslations("Map");
  const { zoomIn, zoomOut, resetTransform } = useControls();
  const button = "size-10 rounded-full border border-stone-300 bg-white text-lg font-semibold shadow-sm hover:bg-stone-100";
  return (
    <div className="flex items-center justify-between gap-2 max-[360px]:gap-1 big-text:flex-wrap">
      {start}
      <div className={`ml-auto flex shrink-0 gap-2 ${start ? "max-[360px]:gap-1" : ""}`}>
        <button type="button" className={button} onClick={() => zoomOut()} aria-label={t("zoomOut")}>
          −
        </button>
        <button type="button" className={`${button} font-symbol`} onClick={() => resetTransform()} aria-label={t("zoomReset")}>
          ⟲
        </button>
        <button type="button" className={button} onClick={() => zoomIn()} aria-label={t("zoomIn")}>
          +
        </button>
      </div>
    </div>
  );
}

// Pinch, double tap or the buttons zoom the map (F15). At normal size a swipe
// scrolls the page instead of getting stuck on the map (releaseAtBounds).
// `start` goes to the left of the zoom buttons, `note` over the top edge of the map.
export function ZoomableMap({ children, start, note }: { children: ReactNode; start?: ReactNode; note?: ReactNode }) {
  return (
    <TransformWrapper
      minScale={1}
      maxScale={4}
      wheel={{ activationKeys: ["Control"] }}
      panning={{ releaseAtBounds: true }}
      doubleClick={{ mode: "toggle" }}
    >
      <div className="flex flex-col gap-2">
        {/* Buttons sit outside the map, so they never cover a shop. */}
        <Controls start={start} />
        <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <TransformComponent wrapperStyle={{ width: "100%" }} contentStyle={{ width: "100%" }}>
            {children}
          </TransformComponent>
          {note}
        </div>
      </div>
    </TransformWrapper>
  );
}
