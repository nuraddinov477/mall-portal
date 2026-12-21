// Tests for lib/admin/validation.ts. They protect what reaches Supabase from
// the admin forms (N15), the strength of temporary passwords, and which
// paths get a session cookie (only the admin panel).
import { describe, expect, it } from "vitest";
import {
  TEMP_PASSWORD_LENGTH,
  generateTempPassword,
  isAdminPath,
  parseCredentials,
  parseNewPassword,
  parseNewStaff,
} from "@/lib/admin/validation";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe("parseCredentials", () => {
  it("trims and lowercases the email", () => {
    expect(parseCredentials(form({ email: "  Ali@Example.UZ ", password: "x" }))).toEqual({
      ok: true,
      value: { email: "ali@example.uz", password: "x" },
    });
  });

  it.each([
    ["no @", { email: "ali.example.uz", password: "x" }],
    ["a space inside", { email: "ali @example.uz", password: "x" }],
    ["an empty password", { email: "ali@example.uz", password: "" }],
    ["a password over 72 bytes", { email: "ali@example.uz", password: "я".repeat(37) }],
  ])("refuses %s with one generic error", (_label, fields) => {
    expect(parseCredentials(form(fields))).toEqual({ ok: false, error: "invalid" });
  });
});

describe("parseNewPassword", () => {
  it("accepts 12 or more characters typed twice the same", () => {
    expect(parseNewPassword(form({ password: "uzun-parol-12", repeat: "uzun-parol-12" }))).toEqual({
      ok: true,
      value: "uzun-parol-12",
    });
  });

  it.each([
    ["tooShort", { password: "qisqa-parol", repeat: "qisqa-parol" }],
    ["mismatch", { password: "uzun-parol-12", repeat: "uzun-parol-13" }],
    ["tooLong", { password: "a".repeat(73), repeat: "a".repeat(73) }],
  ])("returns %s", (error, fields) => {
    expect(parseNewPassword(form(fields))).toEqual({ ok: false, error });
  });
});

describe("parseNewStaff", () => {
  it("accepts the two roles of the PRD", () => {
    for (const role of ["superadmin", "content_manager"]) {
      expect(parseNewStaff(form({ email: "vali@example.uz", role }))).toEqual({
        ok: true,
        value: { email: "vali@example.uz", role },
      });
    }
  });

  it("refuses any other role, so a form edit cannot invent one", () => {
    expect(parseNewStaff(form({ email: "vali@example.uz", role: "owner" }))).toEqual({
      ok: false,
      error: "invalidRole",
    });
  });

  it("refuses a bad email", () => {
    expect(parseNewStaff(form({ email: "vali", role: "content_manager" }))).toEqual({
      ok: false,
      error: "invalidEmail",
    });
  });
});

describe("generateTempPassword", () => {
  it("has 16 characters without look-alikes (0, O, 1, l, I)", () => {
    for (let i = 0; i < 200; i++) {
      const password = generateTempPassword();
      expect(password).toHaveLength(TEMP_PASSWORD_LENGTH);
      expect(password).toMatch(/^[A-HJ-NP-Za-km-z2-9]+$/);
    }
  });

  it("is different every time", () => {
    const passwords = new Set(Array.from({ length: 1000 }, generateTempPassword));
    expect(passwords.size).toBe(1000);
  });
});

describe("isAdminPath", () => {
  it.each(["/uz/admin", "/ru/admin", "/uz/admin/login", "/ru/admin/access"])("is true for %s", (path) => {
    expect(isAdminPath(path)).toBe(true);
  });

  it.each(["/uz", "/uz/shops/admin", "/uz/administrator", "/admin", "/en/admin"])("is false for %s", (path) => {
    expect(isAdminPath(path)).toBe(false);
  });
});
