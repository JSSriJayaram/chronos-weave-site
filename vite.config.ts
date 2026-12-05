import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // Same paths as vercel.json, so activity data also loads locally.
    proxy: {
      "/proxy/github": {
        target: "https://github.com",
        changeOrigin: true,
        rewrite: (path) => "/users/JSSriJayaram/contributions" + path.replace(/^[^?]*/, ""),
      },
      "/proxy/leetcode": {
        target: "https://leetcode.com",
        changeOrigin: true,
        rewrite: () => "/graphql",
        headers: { Referer: "https://leetcode.com", Origin: "https://leetcode.com" },
      },
    },
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
