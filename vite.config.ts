import { defineConfig } from "vite";

export default defineConfig({
  // User-site root: /fridolph.github.io/ maps to /.
  base: "/",
  build: {
    target: "es2022",
    sourcemap: false,
  },
  server: {
    host: "127.0.0.1",
  },
  preview: {
    host: "127.0.0.1",
  },
});
