import { readdirSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: { __SHOWROOM_FILES__: JSON.stringify(readdirSync("public/showroom").map(name => "/showroom/" + name)) },
  server: { host: true }, // lets you open the site on your phone with plain `npm run dev`
  build: {
    chunkSizeWarningLimit: 1300,
  },
});
