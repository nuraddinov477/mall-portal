"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { TransformComponent, TransformWrapper, useControls } from "react-zoom-pan-pinch";

function Controls() {
  const t = useTranslations("Map");
  const { zoomIn, zoomOut, resetTransform } = useControls();
  const button = "size-10 rounded-full border border-stone-300 bg-white text-lg font-semibold shadow-sm hover:bg-stone-100";
  return (
    <div className="flex justify-end gap-2">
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
  );
}

// Pinch, double tap or the buttons zoom the map (F15). At normal size a swipe
// scrolls the page instead of getting stuck on the map (releaseAtBounds).
export function ZoomableMap({ children }: { children: ReactNode }) {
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
        <Controls />
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <TransformComponent wrapperStyle={{ width: "100%" }} contentStyle={{ width: "100%" }}>
            {children}
          </TransformComponent>
        </div>
      </div>
    </TransformWrapper>
  );
}
