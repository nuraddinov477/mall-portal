// Rules for a photo uploaded in the panel, shared by the browser and the server.
// A phone photo is 5-8 MB, but Vercel refuses a request over 4.5 MB. So the browser cuts the
// photo to the two sizes the site shows and sends only those (components/admin/PhotoForm.tsx).

export type PhotoKind = "banner" | "shop";
type Box = { width: number; height: number };

// small: phones and lists; large: computers and the big promotion card.
export const PHOTO_BOX: Record<PhotoKind, Record<"small" | "large", Box>> = {
  banner: { small: { width: 960, height: 640 }, large: { width: 1920, height: 1000 } },
  shop: { small: { width: 360, height: 360 }, large: { width: 900, height: 600 } },
};

// Both files together stay under bodySizeLimit in next.config.ts.
export const MAX_PHOTO_BYTES = 900_000;

// The middle part of the photo with the shape of the box. A photo smaller than the box is
// not blown up: the result only gets smaller.
export function cropTo(photo: Box, box: Box) {
  const scale = Math.max(box.width / photo.width, box.height / photo.height);
  const width = box.width / scale;
  const height = box.height / scale;
  const shrink = Math.min(1, scale);
  return {
    x: (photo.width - width) / 2,
    y: (photo.height - height) / 2,
    width,
    height,
    outWidth: Math.max(1, Math.round(width * shrink)),
    outHeight: Math.max(1, Math.round(height * shrink)),
  };
}

// The browser always sends JPEG. Its first and last bytes are fixed, so a renamed document
// or a file cut off on the way does not pass, whatever its name and type say.
export function isWholeJpeg(bytes: Uint8Array): boolean {
  const n = bytes.length;
  return n > 100 && n <= MAX_PHOTO_BYTES
    && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    && bytes[n - 2] === 0xff && bytes[n - 1] === 0xd9;
}
