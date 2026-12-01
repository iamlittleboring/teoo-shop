import { presaleOf } from "./preorders";

// Home hero slides, driven by product metadata (Medusa Admin → product → Metadata):
//   hero         "true"  put the product in the slider (presales are always in, no flag needed)
//   hero_theme   graphite | bone | cobalt | moss   preset palette
//   hero_bg      #rrggbb background, overrides hero_theme
//   hero_ink     #rrggbb text colour; default picks dark or light ink for contrast with the background
//   hero_title   headline instead of the product name
//   hero_text    one line under the headline
const PRESETS = {
    graphite: { bg: "#151517", ink: "#ededea" },
    bone: { bg: "#e8e4db", ink: "#151517" },
    cobalt: { bg: "#2031b5", ink: "#f2f2ee" },
    moss: { bg: "#2b3327", ink: "#ecebe2" },
};
const ORDER = Object.keys(PRESETS);
const HEX = /^#[0-9a-f]{6}$/i;

const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
const hex = (v) => (typeof v === "string" && HEX.test(v.trim()) ? v.trim() : null);

// Admin metadata values arrive as strings, but JSON booleans are accepted too.
const isHeroFlagged = (product) => {
    const v = product.metadata?.hero;
    return v === true || (typeof v === "string" && ["true", "1", "yes"].includes(v.trim().toLowerCase()));
};

// Relative luminance (WCAG) to pick readable ink for a custom background.
const inkFor = (bg) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(bg.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.35 ? "#151517" : "#f2f2ee";
};

const lookOf = (product, index) => {
    const meta = product.metadata || {};
    const preset = PRESETS[meta.hero_theme] || PRESETS[ORDER[index % ORDER.length]];
    const bg = hex(meta.hero_bg);
    return {
        bg: bg || preset.bg,
        ink: hex(meta.hero_ink) || (bg ? inkFor(bg) : preset.ink),
        title: text(meta.hero_title),
        text: text(meta.hero_text),
    };
};

const MAX_AUTO = 4;

// Presales always lead (soonest deadline first). After them: products flagged with metadata.hero
// if any are flagged (full manual control), otherwise the newest products with a photo,
// topped up to MAX_AUTO slides so a single presale never leaves the slider with one screen.
const buildSlides = (products, preorders, now = Date.now()) => {
    const presales = products
        .map((product) => ({ product, presale: presaleOf(product, preorders.get(product.id), now) }))
        .filter((s) => s.presale && s.presale.endsAt > now)
        .sort((a, b) => a.presale.target - b.presale.target);
    const inPresale = new Set(presales.map((s) => s.product.id));
    const byNewest = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const flagged = byNewest.filter((p) => isHeroFlagged(p) && !inPresale.has(p.id)).map((product) => ({ product, presale: null }));
    const auto = byNewest
        .filter((p) => p.image && !inPresale.has(p.id))
        .slice(0, Math.max(0, MAX_AUTO - presales.length))
        .map((product) => ({ product, presale: null }));
    const chosen = [...presales, ...(flagged.length ? flagged : auto)];
    return chosen.map((s, i) => ({ ...s, look: lookOf(s.product, i) }));
};

export { buildSlides, inkFor, isHeroFlagged };
