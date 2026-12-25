import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import createNextIntlPlugin from "next-intl/plugin";

// VERSION is the single source of the app version; it is read once at build time.
const appVersion = readFileSync(new URL("./VERSION", import.meta.url), "utf8").trim();

const nextConfig: NextConfig = {
  env: { APP_VERSION: appVersion },
  cacheComponents: true,
  // Floor plans are read from disk when a page is rebuilt on the server (lib/floorplan.ts).
  outputFileTracingIncludes: { "/**": ["./public/maps/*.svg"] },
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
