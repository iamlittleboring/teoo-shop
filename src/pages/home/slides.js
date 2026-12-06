import { productPath } from "../../lib/products";
import { presaleOf } from "../../lib/preorders";

const PRESETS = {
    graphite: { bg: "#151517", ink: "#ededea" },
    bone: { bg: "#e8e4db", ink: "#151517" },
    cobalt: { bg: "#2031b5", ink: "#f2f2ee" },
    moss: { bg: "#2b3327", ink: "#ecebe2" },
};
const ORDER = Object.keys(PRESETS);
const HEX = /^#[0-9a-f]{6}$/i;
const MAX_AUTO = 4;

// Relative luminance (WCAG) to pick readable ink for a custom background.
const inkFor = (bg) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(bg.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.35 ? "#151517" : "#f2f2ee";
};

// Colours and copy of a slide as set on the admin "Slider" page; presets cycle when no theme is chosen.
const lookOf = (config, index) => {
    const preset = PRESETS[config.theme] || PRESETS[ORDER[index % ORDER.length]];
    const bg = HEX.test(config.bg || "") ? config.bg : null;
    return {
        bg: bg || preset.bg,
        ink: (HEX.test(config.ink || "") && config.ink) || (bg ? inkFor(bg) : preset.ink),
        title: config.title || null,
        text: config.text || null,
    };
};

// A presale that has not ended yet (announced or open); null otherwise.
const livePresale = (product, preorders, now) => {
    const presale = presaleOf(product, preorders.get(product.id), now);
    return presale && presale.endsAt > now ? presale : null;
};

const productSlide = (product, presale, config, index) => {
    const look = lookOf(config, index);
    return {
        key: `product-${product.id}`,
        productId: product.id,
        look,
        presale,
        name: look.title || product.name,
        images: product.images.slice(0, 3),
        label: product.categories[0]?.name || product.collection?.name || "",
        to: productPath(product),
        price: product.price,
        originalPrice: product.originalPrice,
    };
};

// Collection or category: photos of its newest products, the button opens the filtered catalog.
const groupSlide = (config, products, index) => {
    const isCollection = config.type === "collection";
    const items = products.filter((p) => (isCollection ? p.collection?.id === config.target_id : p.categories.some((c) => c.id === config.target_id)));
    const group = isCollection ? items[0]?.collection : items[0]?.categories.find((c) => c.id === config.target_id);
    if (!group) return null;
    const look = lookOf(config, index);
    return {
        key: `${config.type}-${group.id}`,
        productId: null,
        look,
        presale: null,
        name: look.title || group.name,
        images: items.filter((p) => p.image).slice(0, 3).map((p) => p.image),
        label: "",
        to: `/shop?${isCollection ? "collection" : "category"}=${encodeURIComponent(group.handle)}`,
    };
};

// `configured` comes from the admin "Slider" page, in its order. Slides whose product, collection or
// category is gone are skipped. With nothing configured: presales first (soonest deadline), then
// the newest products with a photo, up to MAX_AUTO slides.
export const buildSlides = (products, preorders, configured = [], now = Date.now()) => {
    const byNewest = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const fixed = configured
        .map((config, i) => {
            if (config.type !== "product") return groupSlide(config, byNewest, i);
            const product = products.find((p) => p.id === config.target_id);
            return product ? productSlide(product, livePresale(product, preorders, now), config, i) : null;
        })
        .filter(Boolean);
    if (fixed.length) return fixed;

    const presales = products
        .map((product) => ({ product, presale: livePresale(product, preorders, now) }))
        .filter((s) => s.presale)
        .sort((a, b) => a.presale.target - b.presale.target);
    const inPresale = new Set(presales.map((s) => s.product.id));
    const newest = byNewest
        .filter((p) => p.image && !inPresale.has(p.id))
        .slice(0, Math.max(0, MAX_AUTO - presales.length))
        .map((product) => ({ product, presale: null }));
    return [...presales, ...newest].map((s, i) => productSlide(s.product, s.presale, {}, i));
};
