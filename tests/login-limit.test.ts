// Security review L2: the login counter must not let a stranger lock the admin out.
import { describe, expect, it } from "vitest";
import { loginLimitKeys } from "@/lib/admin/login-limit";

describe("loginLimitKeys", () => {
  it("is different for the same email from two addresses, so one address cannot lock the other out", () => {
    const stranger = loginLimitKeys("admin@mall.uz", "203.0.113.9");
    const admin = loginLimitKeys("admin@mall.uz", "198.51.100.4");
    expect(stranger.byEmailAndIp).not.toBe(admin.byEmailAndIp);
  });
  it("is different for two emails from one address, but both share the per-address counter", () => {
    const a = loginLimitKeys("a@mall.uz", "203.0.113.9");
    const b = loginLimitKeys("b@mall.uz", "203.0.113.9");
    expect(a.byEmailAndIp).not.toBe(b.byEmailAndIp);
    expect(a.byIp).toBe(b.byIp);
  });
  it("keeps the address in the key even for the longest email (the key is cut at 200 characters)", () => {
    const email = `${"x".repeat(240)}@mall.uz`;
    const one = loginLimitKeys(email, "203.0.113.9").byEmailAndIp.slice(0, 200);
    const two = loginLimitKeys(email, "198.51.100.4").byEmailAndIp.slice(0, 200);
    expect(one).not.toBe(two);
  });
});
