// What a shared link and a search engine are told (N10): right addresses in both languages,
// and never that the invented shops are real.
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { safeJson, sentences, shareBase, shareMetadata, structuredData } from "@/lib/share";
import { demoCopy } from "@/lib/share-image";

vi.mock("next-intl/server", () => ({ getTranslations: vi.fn() }));
afterEach(() => vi.unstubAllEnvs());

const page = { locale: "ru", path: "/shops/qadam", title: "Qadam · Storeway (demo)", description: "Демо-магазин." };

describe("shared link", () => {
  it("has its own address, and names the page in the other language", () => {
    vi.stubEnv("SITE_URL", "https://mall.example/");
    const meta = shareMetadata(page);
    expect(meta.openGraph).toMatchObject({ url: "https://mall.example/ru/shops/qadam", title: page.title, description: page.description, locale: "ru_RU" });
    expect(meta.alternates).toEqual({
      canonical: "https://mall.example/ru/shops/qadam",
      languages: { uz: "https://mall.example/uz/shops/qadam", ru: "https://mall.example/ru/shops/qadam" },
    });
    // Naming a picture here would switch off the opengraph-image file.
    expect(meta.openGraph).not.toHaveProperty("images");
  });

  it("a preview shows its own pictures, the live site the public address", () => {
    vi.stubEnv("SITE_URL", "https://mall.example");
    vi.stubEnv("VERCEL_BRANCH_URL", "branch.example");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(shareBase()).toBe("https://branch.example");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(shareBase()).toBe("https://mall.example");
  });

  it("joins the texts of a shop and leaves out the empty ones", () => {
    expect(sentences(["Demo.", null, " 1-qavat ", "", "Ochiqmi?"])).toBe("Demo. 1-qavat. Ochiqmi?");
  });

  it("says demo in every title and description, in both languages", () => {
    for (const { Share: s } of [uz, ru]) {
      for (const text of [s.title, s.homeTitle, s.homeDescription, s.shopDescription, s.promotionsDescription]) expect(text).toMatch(/demo|демо/i);
    }
  });
});

describe("pictures", () => {
  it("every demo photo has a JPEG copy, because the picture engine cannot draw WebP", () => {
    const photos = readdirSync("public/shops/large");
    expect(photos.length).toBeGreaterThan(0);
    for (const file of photos) {
      const copy = readFileSync(`assets/og/${demoCopy(`/shops/${file.replace(".webp", ".svg")}`)}`);
      expect(copy.subarray(0, 3).toString("hex"), file).toBe("ffd8ff");
    }
  });

  it("an uploaded photo and a missing one have no demo copy", () => {
    expect(demoCopy("https://x.supabase.co/catalog/a-large.jpg")).toBeNull();
    expect(demoCopy(null)).toBeNull();
  });
});

describe("structured data", () => {
  const data = structuredData({ ...page, crumbs: [{ name: "Storeway (demo)", path: "" }, { name: "Qadam", path: "/shops/qadam" }] });

  it("describes only the site and its pages, never a real shop or offer", () => {
    expect(data["@graph"].map((x) => x["@type"])).toEqual(["WebSite", "WebPage", "BreadcrumbList"]);
    expect(JSON.stringify(data)).not.toMatch(/"(Store|LocalBusiness|ShoppingCenter|Offer|telephone|address)"/);
  });

  it("a text from the database cannot close the script tag", () => {
    const json = safeJson({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json).name).toBe("</script><script>alert(1)</script>");
  });
});
