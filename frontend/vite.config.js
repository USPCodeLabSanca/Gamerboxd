import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/gamerboxd/" : "/",

  plugins: [react(), tailwindcss()],

  server: {
    host: true,
    proxy: {
      "/rawg-images": {
        target: "https://media.rawg.io",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/rawg-images/, ""),
      },
    },
  },

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./setupTests.js",
  },
}));
