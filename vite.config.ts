import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: { options: { typeAware: true, typeCheck: true } },
  test: { passWithNoTests: true },
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes("node_modules/ag-grid")) return "ag-grid";
          if (
            id.includes("node_modules/naive-ui") ||
            id.includes("node_modules/vueuc") ||
            id.includes("node_modules/@css-render") ||
            id.includes("node_modules/css-render") ||
            id.includes("node_modules/vfonts") ||
            id.includes("node_modules/date-fns") ||
            id.includes("node_modules/seemly") ||
            id.includes("node_modules/treemate") ||
            id.includes("node_modules/vdirs") ||
            id.includes("node_modules/vooks")
          )
            return "naive-ui";
          if (id.includes("node_modules/vue-router")) return "vue";
          if (id.includes("node_modules/@vue")) return "vue";
          if (id.includes("node_modules/vue")) return "vue";
        },
      },
    },
  },
});
