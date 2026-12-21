// "Open now" from the opening hours (Tashkent time, UTC+5, no daylight saving).
// null when the hours are unknown. A closing time before the opening time means
// the shop works past midnight.
export function isOpenAt(opensAt: string | null, closesAt: string | null, now: Date): boolean | null {
  if (!opensAt || !closesAt) return null;
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const current = (now.getUTCHours() * 60 + now.getUTCMinutes() + 300) % 1440;
  const open = minutes(opensAt);
  const close = minutes(closesAt);
  if (open === close) return true; // round the clock
  return open < close ? current >= open && current < close : current >= open || current < close;
}
