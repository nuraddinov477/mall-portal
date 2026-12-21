// Tests for the promotion dates and the cron guard (F18, F19). They protect
// the day boundary in Tashkent (a promotion's last day still counts; at
// midnight Tashkent the next day starts, while it is 19:00 in UTC) and that
// only Vercel's cron, holding the secret, may call /api/cron.
import { describe, expect, it } from "vitest";
import { isCronRequest } from "@/lib/cron";
import { formatDateRange } from "@/lib/format";
import { tashkentToday } from "@/lib/promotions";

describe("tashkentToday", () => {
  it.each([
    ["2026-12-21T18:59:59Z", "2026-12-21"],
    ["2026-12-21T19:00:00Z", "2026-12-22"], // midnight in Tashkent
    ["2026-12-31T19:30:00Z", "2027-01-01"],
    ["2026-06-15T03:00:00Z", "2026-06-15"], // no daylight saving
  ])("%s is %s in Tashkent", (utc, day) => {
    expect(tashkentToday(new Date(utc))).toBe(day);
  });
});

describe("formatDateRange", () => {
  it("writes the year once within one year", () => {
    expect(formatDateRange("2026-12-21", "2026-12-31")).toBe("21.12 – 31.12.2026");
  });
  it("writes both years across new year", () => {
    expect(formatDateRange("2026-12-28", "2027-01-05")).toBe("28.12.2026 – 05.01.2027");
  });
  it("writes a one-day promotion as one date", () => {
    expect(formatDateRange("2026-12-31", "2026-12-31")).toBe("31.12.2026");
  });
});

describe("isCronRequest", () => {
  const secret = "a".repeat(32);
  it("accepts Vercel's header with the secret", () => {
    expect(isCronRequest(`Bearer ${secret}`, secret)).toBe(true);
  });
  it.each([
    ["no header", null, secret],
    ["a wrong secret", `Bearer ${"b".repeat(32)}`, secret],
    ["the secret without Bearer", secret, secret],
    ["no secret configured", "Bearer ", undefined],
    ["an empty secret", "Bearer ", ""],
    ["a too short secret", "Bearer short", "short"],
  ])("refuses %s", (_label, header, configured) => {
    expect(isCronRequest(header, configured)).toBe(false);
  });
});
