// How deep a visitor page is: home, then sections and lists, then one shop.
function depth(path: string): number {
  if (path === "/") return 0;
  return path.startsWith("/shops/") ? 2 : 1;
}

// The size a newly opened page starts from: smaller when going in (it comes closer),
// larger when going back (it moves away). Null: same level, no effect.
export function zoomStart(from: string, to: string): number | null {
  const step = depth(to) - depth(from);
  return step === 0 ? null : step > 0 ? 0.95 : 1.05;
}
