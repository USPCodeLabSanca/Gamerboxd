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
      "/gamerboxd/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/gamerboxd\/api/, ""),
      },
      "/gamerboxd/rawg-images": {
        target: "https://media.rawg.io",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/gamerboxd\/rawg-images/, ""),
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
}));
