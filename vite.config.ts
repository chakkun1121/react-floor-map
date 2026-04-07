import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { resolve } from "path";

export default defineConfig({
  plugins: [react(), dts({ include: ["src"] })],
  build: {
    copyPublicDir: false,
    lib: {
      entry: resolve(__dirname, "src/index.tsx"),
      name: "ReactFloorMap",
      formats: ["es", "umd"],
      fileName: format =>
        `react-floor-map.${format === "es" ? "js" : "umd.cjs"}`,
    },
    rollupOptions: {
      // Reactなどはバンドルに含めず、利用側のプロジェクトのReactを使わせる（重要）
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
  },
});
