// Check of shared links: title, description, picture and structured data of the home page, all
// shops and the promotions, in both languages; the other pages fall back to the home picture.
// Plain requests without a browser, so nothing is counted. Reads only.
//   npm run build && npx next start -p 3100   then   npm run e2e:share
// BASE_URL may be the live site or a preview. SHOTS=<folder> saves the pictures.
import { writeFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`); };
const text = (s) => s?.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const meta = (html, name) => text(html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1]);

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const own = /^\/(uz|ru)(\/promotions|\/shops\/[^/]+)?$/;
check("the sitemap has the home page, shops and promotions in both languages", ["/uz", "/ru", "/uz/promotions", "/ru/promotions"].every((p) => paths.includes(p)) && paths.filter((p) => /\/shops\/./.test(p)).length >= 24, `${paths.length} addresses`);

async function look(path) {
  const html = await (await fetch(BASE + path)).text();
  const locale = path.slice(1, 3), demo = /demo|демо/i;
  const [title, description, image] = ["og:title", "og:description", "og:image"].map((n) => meta(html, n));
  const problems = [];
  if (!demo.test(title ?? "") || (own.test(path) && !demo.test(description ?? ""))) problems.push(`"demo" is missing: ${title} | ${description}`);
  if (title !== text(html.match(/<title>([^<]*)/)?.[1])) problems.push("another title in the browser tab");
  if (/[а-я]/i.test(description ?? "") !== (locale === "ru")) problems.push(`wrong language: ${description}`);
  if (meta(html, "og:locale") !== { uz: "uz_UZ", ru: "ru_RU" }[locale]) problems.push("wrong og:locale");
  if (own.test(path)) {
    if (!image?.includes(`${path}/opengraph-image`)) problems.push(`not its own picture: ${image}`);
    if (new URL(meta(html, "og:url") ?? "http://x").pathname !== path) problems.push("wrong og:url");
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*)/)?.[1] ?? "{}");
    const types = data["@graph"]?.map((x) => x["@type"]).join();
    if (!/^WebSite,WebPage(,BreadcrumbList)?$/.test(types ?? "")) problems.push(`structured data: ${types}`);
  }
  const address = new URL(image ?? "http://x");
  const answer = await fetch(BASE + address.pathname + address.search);
  const png = Buffer.from(await answer.arrayBuffer());
  const size = png.length > 24 ? `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}` : "none";
  // Under 60 KB the photo is missing: the picture engine leaves it out without an error.
  if (answer.status !== 200 || size !== "1200x630" || png.length < 60_000 || png.length > 1_000_000) problems.push(`picture: ${answer.status}, ${size}, ${png.length} bytes`);
  if (process.env.SHOTS && own.test(path)) writeFileSync(`${process.env.SHOTS}/share${path.replaceAll("/", "-")}.png`, png);
  check(path, problems.length === 0, problems.join("; ") || `${title}, ${Math.round(png.length / 1024)} KB`);
}
const queue = [...paths];
await Promise.all(Array.from({ length: 4 }, async () => { for (let p; (p = queue.shift()); ) await look(p).catch((e) => check(p, false, e.message)); }));
process.exit(failed ? 1 : 0);
