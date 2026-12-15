import { defineConfig } from "vite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";

// Restart the dev server when Tailwind tokens change, including cached ESM config.
import "./tailwind.config.js";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "preview-nested-pages",
      configurePreviewServer(server) {
        // Resolve clean URLs to the same nested HTML as Cloudflare Pages.
        const out = resolve(server.config.root, server.config.build.outDir);
        server.middlewares.use((req, _res, next) => {
          const [pathname] = req.url.split("?");
          const path = pathname.replace(/\/$/, "");
          if (
            /^\/[a-z0-9/-]+$/i.test(path) &&
            existsSync(out + path + "/index.html")
          ) {
            req.url = path + "/index.html" + req.url.slice(pathname.length);
          }
          next();
        });
      },
    },
  ],
  ssgOptions: {
    dirStyle: "nested",
    crittersOptions: false,
    beastiesOptions: false,
  },
});
