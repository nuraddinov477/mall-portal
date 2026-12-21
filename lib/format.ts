export type Locale = "uz" | "ru";

// Russian text when the page is Russian and the text exists; otherwise Uzbek.
export function pick(locale: Locale, uz: string, ru: string | null | undefined): string;
export function pick(
  locale: Locale,
  uz: string | null | undefined,
  ru: string | null | undefined,
): string | null;
export function pick(locale: Locale, uz: string | null | undefined, ru: string | null | undefined) {
  return (locale === "ru" && ru) || uz || ru || null;
}

// "10:00:00" from Postgres -> "10:00".
export function formatTime(time: string): string {
  return time.slice(0, 5);
}

// "10:00–22:00", or null when either end is unknown.
export function formatHours(opensAt: string | null, closesAt: string | null): string | null {
  if (!opensAt || !closesAt) return null;
  return `${formatTime(opensAt)}–${formatTime(closesAt)}`;
}

// "+998000000101" -> "+998 00 000 01 01" for reading; the tel: link keeps the raw value.
export function formatPhone(phone: string): string {
  const m = phone.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}

// "2026-12-21", "2026-12-31" -> "21.12 – 31.12.2026"; the year is written once
// when both days are in the same year, and once is enough for one day.
export function formatDateRange(startsOn: string, endsOn: string): string {
  const [sy, sm, sd] = startsOn.split("-");
  const [ey, em, ed] = endsOn.split("-");
  if (startsOn === endsOn) return `${ed}.${em}.${ey}`;
  return sy === ey ? `${sd}.${sm} – ${ed}.${em}.${ey}` : `${sd}.${sm}.${sy} – ${ed}.${em}.${ey}`;
}
