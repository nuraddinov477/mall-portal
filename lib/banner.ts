// Pages with a dark top of their own (components/PageTop.tsx, the home page), so without the
// low banner. Each group stands apart, so one of them can be taken back on its own.
const FIRST = [/^\/$/, /^\/sections\/[^/]+$/];

// A shop.
const SHOPS: RegExp[] = [/^\/shops\/[^/]+$/];

// The map, also of one section.
const MAPS: RegExp[] = [/^(\/sections\/[^/]+)?\/map$/];

// Search, promotions, privacy.
const LISTS: RegExp[] = [/^\/(shops|promotions|privacy)$/];

export const hasArch = (path: string) => [...FIRST, ...SHOPS, ...MAPS, ...LISTS].some((page) => page.test(path));

// Where the visitor is: 0 a page with an arch of its own (no banner), 1 lists and other pages
// (inside the mall), 2 one shop (inside the shop).
export type BannerStep = 0 | 1 | 2;

export function bannerStep(path: string): BannerStep {
  if (hasArch(path)) return 0;
  return path.startsWith("/shops/") ? 2 : 1;
}

// The photo sits in the layout and the text in the page, so both need the same height.
export const PAGE_BANNER = "h-25 lg:h-60";
