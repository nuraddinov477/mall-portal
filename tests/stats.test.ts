// The report (F31-F33): the right days are included, and the days of one key are added together.
import { describe, expect, it } from "vitest";
import { parsePeriod, periodStart, summarize } from "@/lib/admin/stats";

describe("report period", () => {
  it("includes today: 1, 7 and 30 days, also across a month", () => {
    expect(periodStart("day", "2026-12-22")).toBe("2026-12-22");
    expect(periodStart("week", "2026-12-22")).toBe("2026-12-16");
    expect(periodStart("month", "2026-12-22")).toBe("2026-11-23");
    expect(periodStart("week", "2027-01-03")).toBe("2026-12-28");
  });
  it("falls back to today for anything else in the address", () => {
    expect(parsePeriod("week")).toBe("week");
    for (const value of [undefined, "", "year", ["week", "day"]]) expect(parsePeriod(value)).toBe("day");
  });
});

describe("summarize", () => {
  it("adds the days of one key together, keeps QR codes apart and puts the biggest first", () => {
    const s = summarize([
      { metric: "qr", key: "kirish", hits: 1 }, { metric: "qr", key: "lift-1", hits: 5 }, { metric: "qr", key: "kirish", hits: 2 },
      { metric: "visit", key: "", hits: 9 },
    ]);
    expect(s.byKey.qr).toEqual([{ key: "lift-1", hits: 5 }, { key: "kirish", hits: 3 }]);
    expect(s.totals).toEqual({ visit: 9, qr: 8, search: 0, shop: 0, contact: 0, promotion: 0 });
  });
});
