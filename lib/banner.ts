// How close the banner photo is: 0 home (far), 1 sections and lists, 2 one shop (closest).
export type BannerStep = 0 | 1 | 2;

export function bannerStep(path: string): BannerStep {
  if (path === "/") return 0;
  return path.startsWith("/shops/") ? 2 : 1;
}

// The photo sits in the layout and the text in the page, so both need the same height.
export const HOME_BANNER = "h-44 lg:h-96";
export const PAGE_BANNER = "h-22 lg:h-40";
