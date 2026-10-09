import { defineConfig } from "astro/config";

export default defineConfig({
  srcDir: "./apps/web/src",
  publicDir: "./apps/web/public",
  output: "static",
  site: "https://skill-atlas.example",
  build: { format: "directory" },
  vite: { resolve: { alias: { "@domain": "/packages/domain/src" } } },
});
