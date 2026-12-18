import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import createNextIntlPlugin from "next-intl/plugin";

// VERSION is the single source of the app version; it is read once at build time.
const appVersion = readFileSync(new URL("./VERSION", import.meta.url), "utf8").trim();

const nextConfig: NextConfig = {
  env: { APP_VERSION: appVersion },
  cacheComponents: true,
  partialPrefetching: true,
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
