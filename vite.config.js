import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Backend redirects (Google OAuth, mono payments, email links) point at
// STOREFRONT_URL=http://127.0.0.1:5173, so the dev server listens there.
export default defineConfig({
    plugins: [react()],
    server: { host: "127.0.0.1", port: 5173, strictPort: true },
    preview: { host: "127.0.0.1", port: 5173 },
});
