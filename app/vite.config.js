import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  base: "/LOS_DESENBOCADOS/aplicacion/",
  build: {
    outDir: "../aplicacion",
    emptyOutDir: true,
  },
});
