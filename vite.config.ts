import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3001,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
  build: {
    outDir: "app/dist",
  },
  // Explicitly expose environment variables to client
  define: {
    "__VITE_CLERK_PUBLISHABLE_KEY__": JSON.stringify(
      process.env.VITE_CLERK_PUBLISHABLE_KEY
    ),
  },
});
