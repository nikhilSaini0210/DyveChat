import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    host: true, // Enables access via network IP or custom domain
    allowedHosts: ['dev-chat.usenemo.com'], // Whitelist your custom domain
  },
  publicDir: "public",
});

