import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Starting an in-memory Postgres (PGlite) takes a few seconds.
    hookTimeout: 30_000,
  },
});
