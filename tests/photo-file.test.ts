// Tests for lib/photo-file.ts: what the panel sends and what the server lets in.
import { describe, expect, it } from "vitest";
import { cropTo, isWholeJpeg, MAX_PHOTO_BYTES, PHOTO_BOX } from "@/lib/photo-file";

const jpeg = (size: number) => {
  const bytes = new Uint8Array(size);
  bytes.set([0xff, 0xd8, 0xff]);
  bytes.set([0xff, 0xd9], size - 2);
  return bytes;
};

describe("cropTo", () => {
  it("takes the middle of a big photo and makes it exactly as large as the box", () => {
    const cut = cropTo({ width: 4000, height: 3000 }, { width: 900, height: 600 });
    expect(cut.outWidth).toBe(900);
    expect(cut.outHeight).toBe(600);
    expect(cut.x).toBeCloseTo(0);
    expect(cut.y * 2 + cut.height).toBeCloseTo(3000);
  });
  it("never leaves the photo, also when it is upright, and keeps the shape of the box", () => {
    for (const photo of [{ width: 3000, height: 4000 }, { width: 5000, height: 700 }, { width: 200, height: 90 }])
      for (const box of Object.values(PHOTO_BOX).flatMap((b) => Object.values(b))) {
        const cut = cropTo(photo, box);
        expect(cut.x).toBeGreaterThan(-0.001);
        expect(cut.y).toBeGreaterThan(-0.001);
        expect(cut.width).toBeLessThan(photo.width + 0.001);
        expect(cut.height).toBeLessThan(photo.height + 0.001);
        expect(cut.width / cut.height).toBeCloseTo(box.width / box.height);
      }
  });
  it("does not blow up a small photo", () => {
    expect(cropTo({ width: 300, height: 200 }, { width: 900, height: 600 })).toMatchObject({ outWidth: 300, outHeight: 200 });
  });
});

describe("isWholeJpeg", () => {
  it("lets a JPEG in", () => expect(isWholeJpeg(jpeg(5000))).toBe(true));
  it("refuses another file, a cut off one, an empty one and one that is too big", () => {
    expect(isWholeJpeg(new TextEncoder().encode("<svg onload=alert(1)>".repeat(20)))).toBe(false);
    expect(isWholeJpeg(jpeg(5000).slice(0, 4000))).toBe(false);
    expect(isWholeJpeg(new Uint8Array())).toBe(false);
    expect(isWholeJpeg(jpeg(MAX_PHOTO_BYTES + 1))).toBe(false);
  });
});
