import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { resolve } from "path";

export default defineConfig({
  plugins: [react(), dts({ include: ["src"] })],
  build: {
    copyPublicDir: false,
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.tsx"),
        seo: resolve(__dirname, "src/utils/seoStaticInjector.ts"),
      },
      formats: ["es", "cjs"],
    },
    rollupOptions: {
      // Reactなどはバンドルに含めず、利用側のプロジェクトのReactを使わせる（重要）
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "lucide-react",
        "motion/react",
        "react-markdown",
      ],

      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
  },
});
