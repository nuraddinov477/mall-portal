// The public address of the site, no trailing slash. SITE_URL is set in Vercel for
// production; previews get the production address from Vercel itself.
export function siteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
