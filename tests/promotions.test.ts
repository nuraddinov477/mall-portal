// Tests for the promotion dates and the cron guard (F18, F19). They protect
// the day boundary in Tashkent (a promotion's last day still counts; at
// midnight Tashkent the next day starts, while it is 19:00 in UTC) and that
// only Vercel's cron, holding the secret, may call /api/cron.
import { describe, expect, it } from "vitest";
import { isOpenAt } from "@/lib/hours";
import { isCronRequest } from "@/lib/cron";
import { missingTranslation } from "@/lib/admin/missing-translation";
import { parseMallPromo, parseReview } from "@/lib/admin/promotion-form";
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

describe("isOpenAt (Tashkent time)", () => {
  // 2026-12-21 06:00 UTC = 11:00 Tashkent
  const at = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 21, h, m));
  it("open inside the hours, closed outside", () => {
    expect(isOpenAt("10:00:00", "22:00:00", at(6))).toBe(true);
    expect(isOpenAt("10:00:00", "22:00:00", at(4, 59))).toBe(false); // 09:59
    expect(isOpenAt("10:00:00", "22:00:00", at(17))).toBe(false); // 22:00 sharp is closed
  });
  it("handles past-midnight hours and unknown hours", () => {
    expect(isOpenAt("18:00", "02:00", at(20))).toBe(true); // 01:00
    expect(isOpenAt(null, "22:00", at(6))).toBeNull();
  });
});

describe("promotion review forms (F29, F20)", () => {
  const form = (o: Record<string, string>) => Object.assign(new FormData(), {}) && Object.entries(o).reduce((f, [k, v]) => (f.set(k, v), f), new FormData());
  it("a rejection needs a reason; an approval may carry a translation", () => {
    expect(parseReview(form({ id: "3", decision: "reject" }))).toEqual({ ok: false, error: "reasonNeeded" });
    expect(parseReview(form({ id: "3", decision: "reject", reject_reason: "Rasm mos emas" })).ok).toBe(true);
    expect(parseReview(form({ id: "3", decision: "approve", terms_ru: "Скидка" }))).toEqual({ ok: true, value: { id: 3, decision: "approve", terms_uz: null, terms_ru: "Скидка" } });
  });
  it("refuses a bad id or decision", () => {
    expect(parseReview(form({ id: "3; drop", decision: "approve" })).ok).toBe(false);
    expect(parseReview(form({ id: "3", decision: "delete" })).ok).toBe(false);
  });
  it("a mall promotion needs Uzbek terms and sane dates", () => {
    const ok = { terms_uz: "Chegirma", starts_on: "2026-12-21", ends_on: "2026-12-31" };
    expect(parseMallPromo(form(ok), "2026-12-21").ok).toBe(true);
    expect(parseMallPromo(form({ ...ok, ends_on: "2026-12-01" }), "2026-12-21")).toEqual({ ok: false, error: "dates" });
    expect(parseMallPromo(form({ ...ok, terms_uz: " " }), "2026-12-21")).toEqual({ ok: false, error: "invalid" });
  });
});

describe("missingTranslation (phone test of 0.3.0)", () => {
  it("names the empty language, spaces count as empty, and is silent when both are written", () => {
    expect(missingTranslation("Chegirma", "")).toBe("ru");
    expect(missingTranslation("Chegirma", "  \n")).toBe("ru");
    expect(missingTranslation("", "Скидка")).toBe("uz");
    expect(missingTranslation("Chegirma", null)).toBe("ru");
    expect(missingTranslation("Chegirma", "Скидка")).toBeNull();
  });
});
