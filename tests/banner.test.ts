// Tests for bannerStep: the banner photo must come closer from home to section to shop.
import { expect, it } from "vitest";
import { bannerStep } from "@/lib/banner";

it("home is far, sections and lists closer, a shop closest", () => {
  expect(bannerStep("/")).toBe(0);
  for (const path of ["/sections/ayollar", "/promotions", "/map", "/shops"]) expect(bannerStep(path), path).toBe(1);
  expect(bannerStep("/shops/qadam")).toBe(2);
});
