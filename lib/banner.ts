// Pages with a dark first screen and an arch of their own, so without the low banner: the
// home page and a section (not its map).
export const hasArch = (path: string) => path === "/" || /^\/sections\/[^/]+$/.test(path);

// Where the visitor is: 0 a page with an arch of its own (no banner), 1 lists and other pages
// (inside the mall), 2 one shop (inside the shop).
export type BannerStep = 0 | 1 | 2;

export function bannerStep(path: string): BannerStep {
  if (hasArch(path)) return 0;
  return path.startsWith("/shops/") ? 2 : 1;
}

// The photo sits in the layout and the text in the page, so both need the same height.
export const PAGE_BANNER = "h-25 lg:h-60";
