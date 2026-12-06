// Writes public/robots.txt and public/sitemap.xml before `vite build`.
// Products and collections come from the Medusa Store API; if it is unreachable
// (e.g. a build without the backend running) the sitemap keeps only the static pages.
import { writeFileSync } from "node:fs";

import { loadEnv } from "vite";

const env = loadEnv(process.env.NODE_ENV === "development" ? "development" : "production", process.cwd(), "VITE_");
// On Vercel the production domain is known at build time even without VITE_SITE_URL.
const vercelSite = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "";
const site = (env.VITE_SITE_URL || vercelSite).replace(/\/$/, "");
const backend = (env.VITE_MEDUSA_BACKEND_URL || "http://127.0.0.1:9000").replace(/\/$/, "");
const out = new URL("../public/", import.meta.url);

// Search engines reject relative <loc> and Sitemap: URLs, so a deploy without a site URL must not ship them.
if (!site) {
    if (process.env.VERCEL || process.env.CI) throw new Error("[sitemap] set VITE_SITE_URL (e.g. https://example.com)");
    console.warn("[sitemap] VITE_SITE_URL is not set; robots.txt/sitemap.xml use relative paths (local build only)");
}

// Keep in sync with i18n/index.js: Ukrainian has no prefix.
const LANGS = { uk: "", en: "/en", pl: "/pl" };
const STATIC = ["/", "/shop", "/terms", "/privacy", "/returns"];
const PRIVATE = ["/checkout", "/account", "/order-confirmation", "/search"];

const fetchProducts = async () => {
    const all = [];
    for (let offset = 0, count = 1; offset < count; offset += 100) {
        const res = await fetch(`${backend}/store/products?fields=id,handle,updated_at,*collection&limit=100&offset=${offset}`, {
            headers: { "x-publishable-api-key": env.VITE_MEDUSA_PUBLISHABLE_KEY || "" },
            signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.json();
        all.push(...body.products);
        count = body.count ?? all.length;
        if (!body.products.length) break;
    }
    return all;
};

let products = [];
try {
    products = await fetchProducts();
} catch (err) {
    console.warn(`[sitemap] products skipped (${backend}: ${err.message})`);
}

const localized = (prefix, path) => site + encodeURI(prefix && path === "/" ? prefix : prefix + path);
// One <url> per language, each listing every language version (Google's hreflang-in-sitemap format).
const entries = (path, lastmod) => {
    const alternates = [
        ...Object.entries(LANGS).map(([lang, prefix]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${localized(prefix, path)}"/>`),
        `<xhtml:link rel="alternate" hreflang="x-default" href="${localized("", path)}"/>`,
    ].join("");
    const mod = lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : "";
    return Object.values(LANGS).map((prefix) => `  <url><loc>${localized(prefix, path)}</loc>${mod}${alternates}</url>`);
};
const collections = [...new Set(products.map((p) => p.collection?.handle).filter(Boolean))];
const urls = [
    ...STATIC.flatMap((p) => entries(p)),
    ...collections.flatMap((h) => entries(`/collection/${h}`)),
    ...products.flatMap((p) => entries(`/product/${p.handle || p.id}`, p.updated_at)),
];

writeFileSync(
    new URL("sitemap.xml", out),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`
);
const disallow = Object.values(LANGS).flatMap((prefix) => PRIVATE.map((p) => `Disallow: ${prefix}${p}`));
writeFileSync(new URL("robots.txt", out), `User-agent: *\n${disallow.join("\n")}\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[sitemap] ${urls.length} URLs (${products.length} products × ${Object.keys(LANGS).length} languages)`);
