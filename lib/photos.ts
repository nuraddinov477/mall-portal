// Demo photos from Unsplash, stored in public/ (sources: docs/design/fotolar/MANBALAR.md).

// An address written by app/[locale]/admin/photo-actions.ts.
const UPLOADED = /(\/catalog\/[0-9a-f-]{36})-large\.jpg$/;

// The live database still names the old drawings of the 12 demo shops
// ("/shops/qadam.svg"). Each has a photo with the same name, so only the ending
// changes. A photo uploaded in the panel has two files, and the database names the large
// one: here the small one is enough. Any other address stays as it is.
export function shopPhoto(path: string | null): string | null {
  return path?.replace(/^(\/shops\/[a-z0-9-]+)\.svg$/, "$1.webp").replace(UPLOADED, "$1-small.jpg") ?? null;
}

// The same photo in a larger size, for the big promotion card.
export function largeShopPhoto(path: string | null): string | null {
  if (path && UPLOADED.test(path)) return path;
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

// The home page's photo is the one uploaded in the panel, if there is one (F36).
export function homeBanner(path: string | null | undefined) {
  return path ? { phone: path.replace(UPLOADED, "$1-small.jpg"), wide: path } : BANNER[0];
}

// The building in the contacts block. Not the real mall, so the page says "demo photo".
export const BUILDING = {
  src: "/banner/building.webp",
  author: "David Zieglgänsberger",
  source: "https://unsplash.com/photos/modern-building-with-curved-roof-and-glass-facade-at-twilight-oUzSTuBP_uc",
};
