// The red marker and the highlight belong to the shop's own floor only (F13):
// on another floor of the shop page they would point at the wrong place.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Floor, Shop } from "@/lib/catalog";

vi.mock("@/i18n/navigation", () => ({ Link: (props: object) => createElement("a", props) }));
vi.mock("@/lib/floorplan", async (original) => {
  const real = await original<typeof import("@/lib/floorplan")>();
  return {
    ...real,
    // The real function is cached by Next.js, which does not run here.
    loadFloorPlan: async (path: string) =>
      real.parseFloorPlan(readFileSync(new URL(`../public${path}`, import.meta.url), "utf8")),
  };
});

const { FloorPlanSvg } = await import("@/components/FloorPlanSvg");

const floor = (n: number): Floor => ({ id: n * 10, level: n, name_uz: `${n}-qavat`, name_ru: `${n} этаж`, svg_path: `/maps/floor-${n}.svg` });
const shop = (id: number, slug: string, n: number) =>
  ({ id, slug, name: slug, floor_id: n * 10, map_shape_id: `shop-${n}01` }) as Shop;
const shops = [shop(1, "qadam", 1), shop(2, "elegant", 2)];

const MARKER = 'fill="#c8321f"';
const HIGHLIGHT = 'fill="#dce9e2"';
const draw = async (n: number, selectedShopId: number) =>
  renderToStaticMarkup(await FloorPlanSvg({ floor: floor(n), shops, locale: "uz", selectedShopIds: [selectedShopId] }));

describe("red marker of the shop", () => {
  it.each([
    [1, 1, 2],
    [2, 2, 1],
  ])("shop %i: once on its own floor %i, never on floor %i", async (id, own, other) => {
    const ownFloor = await draw(own, id);
    expect(ownFloor.split(MARKER).length - 1).toBe(1);
    expect(ownFloor).toContain(HIGHLIGHT);

    const otherFloor = await draw(other, id);
    expect(otherFloor).not.toContain(MARKER);
    expect(otherFloor).not.toContain(HIGHLIGHT);
    // The other floor is still useful: its shop opens its page.
    expect(otherFloor).toContain(`href="/shops/${shops[2 - id].slug}"`);
  });
});
