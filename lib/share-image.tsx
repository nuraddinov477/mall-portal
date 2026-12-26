import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import { ImageResponse } from "next/og";
import { cloneElement } from "react";
import { Logo, Wordmark } from "@/components/Logo";
import { shopPhoto } from "@/lib/photos";

// The picture of a shared link: the dark green top of the site with a photo in the arch.
export const IMAGE_SIZE = { width: 1200, height: 630 };

const asset = (name: string) => readFile(join(process.cwd(), "assets/og", name));
const jpeg = (data: Buffer) => `data:image/jpeg;base64,${data.toString("base64")}`;

// The picture engine cannot draw WebP, and leaves the place empty without an error. So the demo
// photos have JPEG copies in assets/og; photos from the panel are JPEG already (lib/photo-file.ts).
export function demoCopy(path: string | null): string | null {
  const name = shopPhoto(path)?.match(/^\/shops\/([a-z0-9-]+)\.webp$/)?.[1];
  return name ? `shops/${name}.jpg` : null;
}

// path: as in the database. fallback: a file in assets/og. null: the logo stands in the arch.
async function photoData(path: string | null, fallback: string | null): Promise<string | null> {
  try {
    if (path?.startsWith("https://")) {
      const answer = await fetch(path, { signal: AbortSignal.timeout(5000) });
      if (answer.ok) return jpeg(Buffer.from(await answer.arrayBuffer()));
    }
    const file = demoCopy(path) ?? fallback;
    return file ? jpeg(await asset(file)) : null;
  } catch {
    return null; // a link without the photo is better than a link without a picture
  }
}

export async function shareImage({ locale, title, text, photo, fallback = null }: {
  locale: string; title: string; text?: string | null; photo: string | null; fallback?: string | null;
}) {
  const t = await getTranslations({ locale, namespace: "Site" });
  const [src, regular, bold] = await Promise.all([photoData(photo, fallback), asset("onest-400.ttf"), asset("onest-600.ttf")]);
  const arch = { display: "flex", borderRadius: "300px 300px 0 0" } as const;

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#052a20", color: "#fff", fontFamily: "Onest" }}>
        <div style={{ display: "flex", flex: 1, justifyContent: "space-between", alignItems: "flex-end", padding: "0 64px" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 610, height: 540, padding: "56px 0 44px" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              {cloneElement(Logo({}), { width: 64, height: 64 })}
              {cloneElement(Wordmark({}), { width: 262, height: 30, style: { marginLeft: 18 } })}
              <div style={{ display: "flex", marginLeft: 22, padding: "5px 16px 7px", borderRadius: 12, background: "#f2b933", color: "#062e23", fontSize: 28, fontWeight: 600 }}>{t("demo")}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "block", lineClamp: 3, fontSize: title.length > 24 ? 56 : 80, lineHeight: 1.1, letterSpacing: "-0.025em" }}>{title}</div>
              {text && <div style={{ display: "block", lineClamp: 3, marginTop: 20, fontSize: 34, lineHeight: 1.3, color: "#dce9e2" }}>{text}</div>}
            </div>
          </div>
          <div style={{ ...arch, padding: "26px 26px 0", background: "#0d5a44" }}>
            <div style={{ ...arch, padding: "20px 20px 0", background: "#17775a" }}>
              <div style={{ ...arch, padding: "7px 7px 0", background: "#faf7f2" }}>
                <div style={{ ...arch, width: 300, height: 410, overflow: "hidden", alignItems: "center", justifyContent: "center", background: "#dce9e2", color: "#0b4f3c" }}>
                  {src
                    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page
                    ? <img src={src} width={300} height={410} style={{ objectFit: "cover" }} />
                    : cloneElement(Logo({}), { width: 180, height: 180 })}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", height: 88, padding: "0 64px", borderTop: "2px solid #6b7a58", background: "#04231b", fontSize: 28, color: "#dce9e2" }}>{t("demoProject")}</div>
      </div>
    ),
    {
      ...IMAGE_SIZE,
      fonts: [
        { name: "Onest", data: regular, weight: 400, style: "normal" },
        { name: "Onest", data: bold, weight: 600, style: "normal" },
      ],
      // An hour, like the pages: a photo changed in the panel gets into new shares.
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    },
  );
}
