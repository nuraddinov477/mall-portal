// Where the visitor is on the banner: 0 home (outside the mall), 1 sections and lists
// (inside it), 2 one shop (inside the shop).
export type BannerStep = 0 | 1 | 2;

export function bannerStep(path: string): BannerStep {
  if (path === "/") return 0;
  return path.startsWith("/shops/") ? 2 : 1;
}

// The photo sits in the layout and the text in the page, so both need the same height.
export const HOME_BANNER = "h-55 lg:h-110";
export const PAGE_BANNER = "h-25 lg:h-60";
