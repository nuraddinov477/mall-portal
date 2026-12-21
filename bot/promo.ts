// Parsing of the promotion message a shopkeeper sends (F24). Pure functions, no Telegram.
// Format: "/promo", then the terms, and the LAST line is the end date DD.MM.YYYY.
export type PromoInput = { terms: string; endsOn: string }; // endsOn as "2026-12-31"
export type PromoError = "empty" | "date" | "past" | "far" | "long";

const DATE = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
export const MAX_TERMS = 1000;

export function parsePromo(body: string, today: string): PromoInput | PromoError {
  const lines = body.trim().split(/\r?\n/).map((l) => l.trim());
  if (lines.length < 2 || !lines[0]) return "empty";
  const m = DATE.exec(lines[lines.length - 1]);
  if (!m) return "date";
  const [, d, mo, y] = m.map(Number);
  const iso = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const real = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(real.getTime()) || real.getUTCDate() !== d) return "date";
  if (iso < today) return "past";
  if (real.getTime() - new Date(`${today}T00:00:00Z`).getTime() > 366 * 86400000) return "far";
  const terms = lines.slice(0, -1).join("\n").trim();
  if (!terms) return "empty";
  if (terms.length > MAX_TERMS) return "long";
  return { terms, endsOn: iso };
}

// The invite code in /start <code>: Telegram allows A-Z a-z 0-9 _ - only.
export const INVITE_CODE = /^[A-Za-z0-9_-]{8,40}$/;
