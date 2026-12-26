// Who is asked for the 6-digit code, and what counts as one (Stage 5.8, N18).
import { describe, expect, it } from "vitest";
import { codeLimitKeys } from "@/lib/admin/login-limit";
import { needsCode, parseCode } from "@/lib/admin/second-factor";

const verified = { id: "a", status: "verified" };
const unfinished = { id: "b", status: "unverified" };

describe("needsCode", () => {
  it("never asks people who have no second factor, or did not finish connecting it", () => {
    expect(needsCode("aal1", [])).toBe(false);
    expect(needsCode("aal1", [unfinished])).toBe(false);
  });
  it("asks everyone with a second factor until the session is aal2", () => {
    expect(needsCode("aal1", [unfinished, verified])).toBe(true);
    expect(needsCode("aal2", [verified])).toBe(false);
  });
  it("asks when the token does not say how the person signed in", () => {
    for (const aal of [undefined, null, "", "aal3", 2]) expect(needsCode(aal, [verified])).toBe(true);
  });
});

describe("parseCode", () => {
  const parse = (code: string) => {
    const form = new FormData();
    form.set("code", code);
    return parseCode(form);
  };
  it("accepts six digits, also with the space the apps show", () => {
    expect(parse("123456")).toBe("123456");
    expect(parse(" 012 345 ")).toBe("012345");
  });
  it("refuses everything else", () => {
    for (const bad of ["", "12345", "1234567", "12345a", "१२३४५६"]) expect(parse(bad)).toBeNull();
    expect(parseCode(new FormData())).toBeNull();
  });
});

describe("codeLimitKeys", () => {
  it("counts per address, and per person over all addresses", () => {
    const one = codeLimitKeys("user", "203.0.113.9");
    const two = codeLimitKeys("user", "198.51.100.4");
    expect(one.byUserAndIp).not.toBe(two.byUserAndIp);
    expect(one.byUser).toBe(two.byUser);
    expect(codeLimitKeys("other", "203.0.113.9").byUser).not.toBe(one.byUser);
  });
});
