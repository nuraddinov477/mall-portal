// Tests for zoomStart: going in must zoom in, going back must zoom out.
import { expect, it } from "vitest";
import { zoomStart } from "@/lib/zoom";

it("comes closer on the way in and moves away on the way back", () => {
  for (const [from, to] of [["/", "/sections/ayollar"], ["/sections/ayollar", "/shops/elegant"], ["/", "/shops/elegant"], ["/shops", "/shops/qadam"]]) {
    expect(zoomStart(from, to), `${from} -> ${to}`).toBeLessThan(1);
    expect(zoomStart(to, from), `${to} -> ${from}`).toBeGreaterThan(1);
  }
});
it("does nothing on the same level", () => {
  expect(zoomStart("/shops/qadam", "/shops/elegant")).toBeNull();
  expect(zoomStart("/map", "/promotions")).toBeNull();
  expect(zoomStart("/", "/")).toBeNull();
});
