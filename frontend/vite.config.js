import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom", "react-router-dom", "recharts", "axios"],
    alias: {
      "@panels": path.resolve(__dirname, "../panels/src"),
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
      "react-router-dom": path.resolve(__dirname, "node_modules/react-router-dom"),
      axios: path.resolve(__dirname, "node_modules/axios"),
      "lucide-react": path.resolve(__dirname, "node_modules/lucide-react"),
      "react-icons": path.resolve(__dirname, "node_modules/react-icons"),
      "react-hot-toast": path.resolve(__dirname, "node_modules/react-hot-toast"),
      "react-toastify": path.resolve(__dirname, "node_modules/react-toastify"),
      recharts: path.resolve(__dirname, "node_modules/recharts"),
    },
  },
  server: {
    port: 3002,
    fs: {
      allow: [".."],
    },
  },
});
