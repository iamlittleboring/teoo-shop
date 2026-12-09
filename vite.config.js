import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const LAYERS = {
    "@app": "App",
    "@pages": "Pages",
    "@widgets": "Widgets",
    "@features": "Features",
    "@entities": "Entities",
    "@shared": "Shared",
};

// Same aliases as jsconfig.json, so the editor and the build resolve imports alike.
const alias = Object.fromEntries(
    Object.entries(LAYERS).map(([key, folder]) => [key, fileURLToPath(new URL(`./src/${folder}`, import.meta.url))])
);

// public/_headers allows fetch() to any https host because it can't know the backend URL;
// this meta narrows it to the backend and analytics (a page enforces both policies).
const connectSrcPolicy = (backendUrl) => ({
    name: "connect-src-policy",
    apply: "build",
    transformIndexHtml: () => [
        {
            tag: "meta",
            attrs: {
                "http-equiv": "Content-Security-Policy",
                content: `connect-src 'self' ${new URL(backendUrl).origin} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://challenges.cloudflare.com`,
            },
            injectTo: "head-prepend",
        },
    ],
});

// Backend redirects (Google OAuth, mono payments, email links) point at
// STOREFRONT_URL=http://127.0.0.1:5173, so the dev server listens there.
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    return {
        plugins: [react(), connectSrcPolicy(env.VITE_MEDUSA_BACKEND_URL || "http://127.0.0.1:9000")],
        resolve: { alias },
        server: { host: "127.0.0.1", port: 5173, strictPort: true },
        preview: { host: "127.0.0.1", port: 5173 },
    };
});
