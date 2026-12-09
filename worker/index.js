// Link previews for social crawlers (Telegram, Viber, Facebook, ...), which don't run JS.
// wrangler.jsonc runs this only on product URLs; people and Googlebot get the SPA from env.ASSETS.
const LOCALES = { uk: ["uk-UA", "uk_UA"], en: ["en-GB", "en_GB"], pl: ["pl-PL", "pl_PL"] };
const BOTS = /facebookexternalhit|Facebot|Twitterbot|TelegramBot|WhatsApp|Viber|Slackbot|Discordbot|LinkedInBot|Pinterestbot|Pinterest\/0\.|vkShare|SkypeUriPreview|redditbot|Embedly/i;
const PRODUCT_PATH = /^\/(?:(en|pl)\/)?product\/([^/]+)\/?$/;

const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const fetchProduct = async (env, slug, locale) => {
    const backend = env.VITE_MEDUSA_BACKEND_URL;
    const fields = "fields=title,subtitle,description,handle,thumbnail,*images";
    const url = slug.startsWith("prod_")
        ? `${backend}/store/products/${encodeURIComponent(slug)}?${fields}`
        : `${backend}/store/products?handle=${encodeURIComponent(slug)}&limit=1&${fields}`;
    const res = await fetch(url, {
        headers: { "x-publishable-api-key": env.VITE_MEDUSA_PUBLISHABLE_KEY, "x-medusa-locale": locale },
        signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    return body.product || body.products?.[0] || null;
};

const renderPage = ({ lang, title, description, image, url }) => {
    const e = escapeHtml;
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(url)}">
<meta property="og:site_name" content="16x16"><meta property="og:type" content="product">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${e(url)}"><meta property="og:locale" content="${LOCALES[lang][1]}">
${image ? `<meta property="og:image" content="${e(image)}"><meta name="twitter:image" content="${e(image)}">` : ""}
<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}">
</head><body><h1>${e(title)}</h1><p>${e(description)}</p><a href="${e(url)}">${e(url)}</a></body></html>`;
};

// These pages carry no scripts or styles, so the policy allows nothing but https images.
const html = (body, status, cache) =>
    new Response(body, {
        status,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": cache,
            "Content-Security-Policy": "default-src 'none'; img-src https:",
            "X-Content-Type-Options": "nosniff",
        },
    });

const fetchHandler = async (request, env) => {
    const url = new URL(request.url);
    const match = PRODUCT_PATH.exec(url.pathname);
    if (!match || !BOTS.test(request.headers.get("user-agent") || "")) return env.ASSETS.fetch(request);

    const lang = match[1] || "uk";
    const notFound = () => html("<!doctype html><title>Not found — 16x16</title>", 404, "public, max-age=60");
    let slug;
    try {
        slug = decodeURIComponent(match[2]).slice(0, 200);
    } catch {
        return notFound();
    }
    let product;
    try {
        product = await fetchProduct(env, slug, LOCALES[lang][0]);
    } catch {
        // Backend down or slow: the crawler should come back, not forget the page.
        const res = html("<!doctype html><title>16x16</title>", 503, "no-store");
        res.headers.set("Retry-After", "300");
        return res;
    }
    if (!product) return notFound();

    const site = env.VITE_SITE_URL;
    const prefix = lang === "uk" ? "" : `/${lang}`;
    const image = product.images?.[0]?.url || product.thumbnail || "";
    const description = (product.subtitle || product.description || "").replace(/\s+/g, " ").trim().slice(0, 160);
    return html(
        renderPage({ lang, title: `${product.title} — 16x16`, description, image, url: `${site}${prefix}/product/${product.handle || slug}` }),
        200,
        "public, max-age=600, stale-while-revalidate=86400",
    );
};

export default { fetch: fetchHandler };
export { escapeHtml, renderPage };
