// Link previews for social crawlers (Telegram, Viber, Facebook, ...), which don't run JS.
// vercel.json rewrites /product/:slug here only for their user agents; people and Googlebot get the SPA.
const BACKEND = (process.env.VITE_MEDUSA_BACKEND_URL || "").replace(/\/$/, "");
const SITE = (process.env.VITE_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")).replace(/\/$/, "");
const LOCALES = { uk: ["uk-UA", "uk_UA"], en: ["en-GB", "en_GB"], pl: ["pl-PL", "pl_PL"] };

const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const fetchProduct = async (slug, locale) => {
    const fields = "fields=title,subtitle,description,handle,thumbnail,*images";
    const url = slug.startsWith("prod_")
        ? `${BACKEND}/store/products/${encodeURIComponent(slug)}?${fields}`
        : `${BACKEND}/store/products?handle=${encodeURIComponent(slug)}&limit=1&${fields}`;
    const res = await fetch(url, {
        headers: { "x-publishable-api-key": process.env.VITE_MEDUSA_PUBLISHABLE_KEY || "", "x-medusa-locale": locale },
        signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body.product || body.products?.[0] || null;
};

const renderPage = ({ lang, title, description, image, url }) => {
    const e = escapeHtml;
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(url)}">
<meta property="og:site_name" content="teoo"><meta property="og:type" content="product">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${e(url)}"><meta property="og:locale" content="${LOCALES[lang][1]}">
${image ? `<meta property="og:image" content="${e(image)}"><meta name="twitter:image" content="${e(image)}">` : ""}
<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}">
</head><body><h1>${e(title)}</h1><p>${e(description)}</p><a href="${e(url)}">${e(url)}</a></body></html>`;
};

export default async function handler(req, res) {
    const lang = LOCALES[req.query.lang] ? req.query.lang : "uk";
    const slug = String(req.query.slug || "").slice(0, 200);
    let product = null;
    try {
        if (BACKEND && slug) product = await fetchProduct(slug, LOCALES[lang][0]);
    } catch {
        // backend down or slow: answer 404 below rather than hang the crawler
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (!product) {
        res.setHeader("Cache-Control", "public, s-maxage=60");
        return res.status(404).send("<!doctype html><title>Not found — teoo</title>");
    }
    const prefix = lang === "uk" ? "" : `/${lang}`;
    const image = product.images?.[0]?.url || product.thumbnail || "";
    const description = (product.subtitle || product.description || "").replace(/\s+/g, " ").trim().slice(0, 160);
    res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
    res.status(200).send(renderPage({ lang, title: `${product.title} — teoo`, description, image, url: `${SITE}${prefix}/product/${product.handle || slug}` }));
}

export { escapeHtml, renderPage };
