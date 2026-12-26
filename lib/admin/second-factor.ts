// The rules of the second factor (N18, Stage 5.8). Pure functions, so tests can check them.

export type Factor = { id: string; status: string; factor_type?: string };

export const verifiedFactors = (factors: Factor[]) => factors.filter((f) => f.status === "verified");

// Only people who connected a second factor are asked for a code. "aal" comes from the signed
// access token: aal1 = password, aal2 = password and code. Anything but aal2 counts as "no code yet".
export function needsCode(aal: unknown, factors: Factor[]): boolean {
  return verifiedFactors(factors).length > 0 && aal !== "aal2";
}

// Apps show the code as "123 456", so spaces are fine.
export function parseCode(form: FormData): string | null {
  const value = form.get("code");
  const code = typeof value === "string" ? value.replace(/\s/g, "") : "";
  return /^[0-9]{6}$/.test(code) ? code : null;
}
