import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import createNextIntlPlugin from "next-intl/plugin";

// VERSION is the single source of the app version; it is read once at build time.
const appVersion = readFileSync(new URL("./VERSION", import.meta.url), "utf8").trim();

const nextConfig: NextConfig = {
  env: { APP_VERSION: appVersion },
  cacheComponents: true,
  // Read from disk on the server: floor plans when a page is rebuilt (lib/floorplan.ts), the font
  // and photos for the pictures of shared links (lib/share-image.tsx).
  outputFileTracingIncludes: { "/**": ["./public/maps/*.svg", "./assets/og/**/*"] },
  partialPrefetching: true,
  // A panel photo arrives as two files of at most 0.9 MB each (lib/photo-file.ts).
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
