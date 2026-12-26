// Tests for discountBadge: the yellow mark must never promise a wrong discount.
import { expect, it } from "vitest";
import { discountBadge, promotionMark } from "@/lib/promotions";

it("reads the percent from Uzbek and Russian terms", () => {
  expect(discountBadge("Barcha poyabzalga 20% chegirma")).toBe("−20%");
  expect(discountBadge("Скидка 5 % на всё")).toBe("−5%");
  expect(discountBadge("20% chegirma, faqat 20% belgisi borlarga")).toBe("−20%");
});
it("shows no percent when there is none, or it is unclear", () => {
  for (const terms of [null, "", "Ikkinchi kofe sovg'a: 1 ta olsangiz, 1 ta bepul", "10% dan 50% gacha", "0% bo'lib to'lash", "120%", "2,5% keshbek"])
    expect(discountBadge(terms), String(terms)).toBeNull();
});
it("the mark in a list is the percent or 1+1, else nothing (a gift)", () => {
  expect(promotionMark("Barcha poyabzalga 20% chegirma")).toBe("−20%");
  expect(promotionMark("Kofe 1 + 1")).toBe("1+1");
  for (const terms of [null, "Ikkinchi kofe sovg'a: 1 ta olsangiz, 1 ta bepul", "+998 00 000 01 03", "10+15"]) expect(promotionMark(terms), String(terms)).toBeNull();
});
