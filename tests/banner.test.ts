// Tests for bannerStep: the banner photo must come closer from home to section to shop.
import { expect, it } from "vitest";
import { bannerStep } from "@/lib/banner";

it("home is far, sections and lists closer, a shop closest", () => {
  for (const path of ["/", "/sections/ayollar"]) expect(bannerStep(path), path).toBe(0);
  for (const path of ["/sections/ayollar/map", "/promotions", "/map", "/shops"]) expect(bannerStep(path), path).toBe(1);
  expect(bannerStep("/shops/qadam")).toBe(2);
});
