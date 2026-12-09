import { defineConfig } from "@usehercules/vite-tanstack";

export default defineConfig({
  cloudflare: false,
  vite: { build: { outDir: "dist-docker" } },
});
