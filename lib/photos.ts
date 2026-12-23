// Demo photos from Unsplash, stored in public/ (sources: docs/design/fotolar/MANBALAR.md).

// The live database still names the old drawings of the 12 demo shops
// ("/shops/qadam.svg"). Each has a photo with the same name, so only the ending
// changes. Any other address, such as a real shop's own picture, stays as it is.
export function shopPhoto(path: string | null): string | null {
  return path?.replace(/^(\/shops\/[a-z0-9-]+)\.svg$/, "$1.webp") ?? null;
}

// The 6 sections of the site (public/sections). A new section shows without a photo.
const SECTIONS = new Set(["erkaklar", "ayollar", "bolalar", "oyoq-kiyim", "kosmetika", "boshqalar"]);
export const sectionPhoto = (slug: string) => (SECTIONS.has(slug) ? `/sections/${slug}.webp` : null);

// A phone gets its own smaller file, so it does not download the wide one.
export const BANNER = { phone: "/banner/phone.webp", wide: "/banner/wide.webp" };
