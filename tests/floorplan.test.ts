// Floor plan parsing and map labels (F12-F15).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LABEL_FONT, parseFloorPlan, wrapLabel } from "@/lib/floorplan";

const plan = (n: number) =>
  parseFloorPlan(readFileSync(new URL(`../public/maps/floor-${n}.svg`, import.meta.url), "utf8"));

describe("parseFloorPlan", () => {
  it("finds the 6 shop places of each floor with their size", () => {
    for (const n of [1, 2]) {
      const shapes = plan(n).shapes;
      expect(shapes.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6].map((i) => `shop-${n}0${i}`));
      expect(shapes.every((s) => s.width > 0 && s.height > 0)).toBe(true);
    }
  });

  it("removes ids and comments, so both floors can sit on one page", () => {
    const { markup, viewBox } = plan(1);
    expect(viewBox).toBe("0 0 400 300");
    expect(markup).not.toMatch(/\sid="/);
    expect(markup).not.toContain("<!--");
  });
});

describe("wrapLabel", () => {
  const fits = (lines: string[], width: number) =>
    lines.every((l) => l.length * LABEL_FONT * 0.6 <= width - 8 + LABEL_FONT * 0.6);

  it("keeps a short name on one line", () => {
    expect(wrapLabel("Qadam", 120)).toEqual(["Qadam"]);
  });

  it("splits a long name into two lines that fit the shape", () => {
    const lines = wrapLabel("Kofe Burchak", 90);
    expect(lines).toEqual(["Kofe", "Burchak"]);
    expect(fits(lines, 90)).toBe(true);
  });

  it("never returns more than two lines", () => {
    const lines = wrapLabel("A Very Long Shop Name That Goes On", 85);
    expect(lines.length).toBeLessThanOrEqual(2);
    expect(fits(lines, 85)).toBe(true);
  });
});
