import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/",

  plugins: [react(), tailwindcss()],

  server: {
    host: true,
    proxy: {
      "/rawg-images": {
        target: "https://media.rawg.io",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/rawg-images/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (request) => {
            request.removeHeader("cookie");
            request.removeHeader("authorization");
          });
        },
      },
    },
  },

  preview: {
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/rawg-images": {
        target: "https://media.rawg.io",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/rawg-images/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (request) => {
            request.removeHeader("cookie");
            request.removeHeader("authorization");
          });
        },
      },
    },
  },

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./setupTests.js",
  },
});