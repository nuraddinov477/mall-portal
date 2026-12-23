// Demo photos from Unsplash, stored in public/ (sources: docs/design/fotolar/MANBALAR.md).

// The live database still names the old drawings of the 12 demo shops
// ("/shops/qadam.svg"). Each has a photo with the same name, so only the ending
// changes. Any other address, such as a real shop's own picture, stays as it is.
export function shopPhoto(path: string | null): string | null {
  return path?.replace(/^(\/shops\/[a-z0-9-]+)\.svg$/, "$1.webp") ?? null;
}

// The same photo in 600x400, for the big promotion card. Only demo photos have one.
export function largeShopPhoto(path: string | null): string | null {
  return shopPhoto(path)?.replace(/^\/shops\/([a-z0-9-]+\.webp)$/, "/shops/large/$1") ?? null;
}

// A promotion shows the picture the shop sent through the bot. The demo ones were
// coloured squares ("/demo/..."), so they show the shop's photo, like one without a picture.
// The whole mall's promotion has no shop: it gets the photo from inside the mall.
export function promotionPhoto(path: string | null, shopImage: string | null | undefined, large = false): string {
  if (path && !path.startsWith("/demo/")) return path;
  return (large ? largeShopPhoto : shopPhoto)(shopImage ?? null) ?? BANNER[1].phone;
}

// The 6 sections of the site (public/sections). A new section shows without a photo.
const SECTIONS = new Set(["erkaklar", "ayollar", "bolalar", "oyoq-kiyim", "kosmetika", "boshqalar"]);
export const sectionPhoto = (slug: string) => (SECTIONS.has(slug) ? `/sections/${slug}.webp` : null);

// The banner tells a walk: the mall from outside (home), inside it (sections and lists),
// inside a shop. The order is the step of lib/banner.ts. A phone gets its own smaller files.
export const BANNER = ["outside", "inside", "store"].map((name) => ({
  phone: `/banner/${name}-phone.webp`,
  wide: `/banner/${name}-wide.webp`,
}));

// The building in the contacts block. Not the real mall, so the page says "demo photo".
export const BUILDING = {
  src: "/banner/building.webp",
  author: "David Zieglgänsberger",
  source: "https://unsplash.com/photos/modern-building-with-curved-roof-and-glass-facade-at-twilight-oUzSTuBP_uc",
};
