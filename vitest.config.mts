import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Same "@/..." imports as the app (tsconfig.json paths).
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Starting an in-memory Postgres (PGlite) takes a few seconds.
    hookTimeout: 30_000,
    // Each PGlite file takes about 700 MB. More than 3 at once can use up a 6 GB computer, and are no faster.
    maxWorkers: 3,
  },
});
