// Tests for lib/route.ts on the real floor plans: the way must end at the shop's own door and
// must not cross a shop, the WC, the escalator or the lift.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFloorPlan } from "@/lib/floorplan";
import { routeTo } from "@/lib/route";

const file = (n: number) => readFileSync(new URL(`../public/maps/floor-${n}.svg`, import.meta.url), "utf8");
const landmarks = (svg: string) =>
  [...svg.matchAll(/class="landmark">\s*<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));

// The points of "M x y V y H x Q cx cy x y", with a point every few units between them.
function points(d: string) {
  const out: [number, number][] = [];
  let x = 0, y = 0;
  for (const [, name, args] of d.matchAll(/([MVHQ])([^MVHQ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    const [tx, ty] = name === "V" ? [x, n[0]] : name === "H" ? [n[0], y] : name === "Q" ? [n[2], n[3]] : n;
    if (name !== "M") for (let i = 1; i <= 40; i++) out.push([x + ((tx - x) * i) / 40, y + ((ty - y) * i) / 40]);
    [x, y] = [tx, ty];
  }
  return out;
}

describe("routeTo", () => {
  it.each([[1, "entrance"], [2, "escalator"]])("floor %i: from the %s to the door of every shop, through nothing else", (n, kind) => {
    const svg = file(n);
    const plan = parseFloorPlan(svg);
    expect(plan.start?.kind).toBe(kind);
    expect(plan.shapes).toHaveLength(6);
    expect(landmarks(svg)).toHaveLength(3);
    for (const shape of plan.shapes) {
      const route = routeTo(shape, plan)!;
      const way = points(route.d);
      const [endX, endY] = way.at(-1)!;
      expect(endX, shape.id).toBeCloseTo(shape.x + shape.width / 2);
      expect([shape.y, shape.y + shape.height], shape.id).toContain(endY);
      expect([route.x, route.y]).toEqual([endX, endY]);
      const blocks = [...plan.shapes.map((s) => [s.x, s.y, s.width, s.height]), ...landmarks(svg)];
      for (const [x, y, w, h] of blocks)
        expect(way.filter(([px, py]) => px > x + 0.01 && px < x + w - 0.01 && py > y + 0.01 && py < y + h - 0.01), `${shape.id} crosses ${x},${y}`).toEqual([]);
    }
  });
  it("says nothing when a plan has no corridor or start", () => {
    expect(routeTo({ id: "a", x: 0, y: 0, width: 10, height: 10 }, { corridor: null, start: null })).toBeNull();
  });
});
