"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useId, useLayoutEffect, useState } from "react";
import { useControls } from "react-zoom-pan-pinch";
import { ZoomableMap } from "@/components/ZoomableMap";

type FloorView = { id: number; label: string; content: ReactNode };

// The map on a shop page with its own floor switch (F12, F13). Every floor is
// already rendered; a tap only shows another drawing, the page stays as it is.
export function ShopFloorMap({
  floors,
  shopFloorId,
  shopName,
}: {
  floors: FloorView[];
  shopFloorId: number;
  shopName: string;
}) {
  const t = useTranslations("Shop");
  // Next.js keeps a page it leaves in the DOM, so fixed ids could repeat.
  const id = useId();
  const [active, setActive] = useState(shopFloorId);

  // Next.js also keeps the state of a page it hides: without this, coming back
  // to the shop would open on the floor looked at last, not on its own.
  useLayoutEffect(() => () => setActive(shopFloorId), [shopFloorId]);

  const own = floors.find((f) => f.id === shopFloorId);
  return (
    <ZoomableMap
      start={
        floors.length > 1 && (
          <FloorButtons id={id} floors={floors} active={active} shopFloorId={shopFloorId} onSelect={setActive} />
        )
      }
      note={
        // In the empty margin of the drawing: the map does not move and no shop is
        // covered. A line of its own would push the map off a 640 px phone screen.
        <p aria-live="polite" data-floor-note className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
          {active !== shopFloorId && own && (
            <span className="rounded-b-lg bg-brand-50 px-3 text-xs leading-4 font-semibold text-brand-800">
              {t("onOtherFloor", { shop: shopName, floor: own.label })}
            </span>
          )}
        </p>
      }
    >
      {floors.map((floor) => (
        <div
          key={floor.id}
          role={floors.length > 1 ? "tabpanel" : undefined}
          id={`${id}-panel-${floor.id}`}
          aria-labelledby={floors.length > 1 ? `${id}-tab-${floor.id}` : undefined}
          hidden={floor.id !== active}
          className="w-full"
        >
          {floor.content}
        </div>
      ))}
    </ZoomableMap>
  );
}

function FloorButtons({
  id,
  floors,
  active,
  shopFloorId,
  onSelect,
}: {
  id: string;
  floors: FloorView[];
  active: number;
  shopFloorId: number;
  onSelect: (floorId: number) => void;
}) {
  const t = useTranslations("Map");
  const { resetTransform } = useControls();
  return (
    <div role="tablist" aria-label={t("floorsLabel")} className="flex min-w-0 -m-0.5 gap-2 overflow-x-auto p-0.5 max-[360px]:gap-1">
      {floors.map((floor) => (
        <button
          key={floor.id}
          type="button"
          role="tab"
          id={`${id}-tab-${floor.id}`}
          aria-controls={`${id}-panel-${floor.id}`}
          aria-selected={floor.id === active}
          onClick={() => {
            onSelect(floor.id);
            resetTransform(0);
          }}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 text-sm font-medium text-stone-700 max-[360px]:gap-1 max-[360px]:px-1.5 aria-selected:border-brand-700 aria-selected:bg-brand-700 aria-selected:text-white"
        >
          {floor.label}
          {floor.id === shopFloorId && (
            <>
              {/* Same red as the dot on the map; the white ring keeps it visible on green. */}
              <span aria-hidden data-shop-dot className="size-2.5 rounded-full border border-white bg-[#c8321f]" />
              <span className="sr-only">{t("shopHere")}</span>
            </>
          )}
        </button>
      ))}
    </div>
  );
}
