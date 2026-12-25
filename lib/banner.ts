// Where the visitor is: 0 home (it has a gate of its own, no banner), 1 sections and lists
// (inside the mall), 2 one shop (inside the shop).
export type BannerStep = 0 | 1 | 2;

export function bannerStep(path: string): BannerStep {
  if (path === "/") return 0;
  return path.startsWith("/shops/") ? 2 : 1;
}

// The photo sits in the layout and the text in the page, so both need the same height.
export const PAGE_BANNER = "h-25 lg:h-60";
