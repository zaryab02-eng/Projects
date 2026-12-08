import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: true }, // lets you open the site on your phone with plain `npm run dev`
  build: {
    chunkSizeWarningLimit: 1300,
    rollupOptions: {
      output: {
        // 3D code is loaded only when needed, in its own file
        manualChunks: { three: ["three", "@react-three/fiber", "@react-three/drei"] },
      },
    },
  },
});
