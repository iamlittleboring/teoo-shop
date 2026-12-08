import { useSyncExternalStore } from "react";

// GA4 via gtag with Google Consent Mode v2 (basic mode): nothing loads from
// Google until the visitor accepts; without VITE_GA_MEASUREMENT_ID nothing loads at all.
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || "";
const CONSENT_KEY = "teoo-consent";
const ATTRIBUTION_KEY = "teoo-attribution";
const PURCHASES_KEY = "teoo-ga-purchases";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

const read = (key) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};
const write = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch {
        // storage unavailable
    }
};

window.dataLayer = window.dataLayer || [];
// gtag.js only understands the `arguments` object, not plain arrays.
function gtag() {
    window.dataLayer.push(arguments);
}

gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });

// Email and Google links carry one-time tokens and addresses in the query, so only UTMs of it may reach analytics.
const pageLocation = () => {
    const query = new URLSearchParams([...new URLSearchParams(window.location.search)].filter(([k]) => UTM_KEYS.includes(k)));
    return window.location.origin + window.location.pathname + (query.size ? `?${query}` : "");
};

// Captured before the router can drop the query string, so UTMs survive
// in-app navigation even when consent is given a few pages later.
const boot = new URLSearchParams(window.location.search);
const bootUtm = Object.fromEntries(UTM_KEYS.filter((k) => boot.get(k)).map((k) => [k, boot.get(k).slice(0, 200)]));
const externalReferrer = (() => {
    try {
        const url = document.referrer && new URL(document.referrer);
        return url && url.host !== window.location.host ? url.origin + url.pathname : "";
    } catch {
        return "";
    }
})();
const bootAttribution = {
    ...bootUtm,
    referrer: externalReferrer,
    landing_page: window.location.pathname,
    first_visit_at: new Date().toISOString(),
};

// First touch wins, except that a campaign visit replaces a stored visit without UTMs.
const saveAttribution = () => {
    const stored = getAttribution();
    if (!stored || (!stored.utm_source && bootUtm.utm_source)) write(ATTRIBUTION_KEY, JSON.stringify(bootAttribution));
};

const getAttribution = () => {
    try {
        return JSON.parse(read(ATTRIBUTION_KEY)) || null;
    } catch {
        return null;
    }
};

let loaded = false;
const load = () => {
    if (loaded || !GA_ID) return;
    loaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(s);
    gtag("js", new Date());
    // SPA: page_view is sent manually on every route change (see trackPageView).
    gtag("config", GA_ID, {
        send_page_view: false,
        page_location: pageLocation(),
        page_referrer: externalReferrer,
        // The landing URL may be gone by the time consent arrives; pass its UTMs explicitly.
        ...(bootUtm.utm_source && {
            campaign_source: bootUtm.utm_source,
            campaign_medium: bootUtm.utm_medium,
            campaign_name: bootUtm.utm_campaign,
            campaign_term: bootUtm.utm_term,
            campaign_content: bootUtm.utm_content,
        }),
    });
};

// --- consent store (banner + footer link) ---
let state = { choice: read(CONSENT_KEY), open: false };
const listeners = new Set();
const emit = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((fn) => fn());
};
const subscribe = (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
};
const useConsent = () => useSyncExternalStore(subscribe, () => state);
const openConsent = () => emit({ open: true });

const forgetVisitor = () => {
    try {
        localStorage.removeItem(ATTRIBUTION_KEY);
    } catch {
        // storage unavailable
    }
    const parts = window.location.hostname.split(".");
    const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
    document.cookie
        .split("; ")
        .map((c) => c.split("=")[0])
        .filter((name) => /^_ga(_|$)/.test(name))
        .forEach((name) => domains.forEach((domain) => (document.cookie = `${name}=; max-age=0; path=/${domain}`)));
};

const setConsent = (choice) => {
    write(CONSENT_KEY, choice);
    emit({ choice, open: false });
    if (choice !== "granted") {
        // gtag.js stays loaded until reload after a revoke, but `track` sends nothing more.
        gtag("consent", "update", { analytics_storage: "denied" });
        forgetVisitor();
        return;
    }
    gtag("consent", "update", { analytics_storage: "granted" });
    saveAttribution();
    const firstLoad = !loaded;
    load();
    if (firstLoad) trackPageView();
};

if (state.choice === "granted") {
    gtag("consent", "update", { analytics_storage: "granted" });
    saveAttribution();
    load();
}

// --- events ---
const track = (name, params) => {
    if (loaded && state.choice === "granted") gtag("event", name, { page_location: pageLocation(), ...params });
};

const trackPageView = () =>
    track("page_view", { page_path: window.location.pathname, page_title: document.title });

// Items accept both mapped cart lines/products and raw Medusa order lines.
const gaItem = (i) => ({
    item_id: i.productId || i.product_id || i.id,
    item_name: i.name || i.product_title,
    item_variant: i.optionsLabel || i.variant_title || undefined,
    item_category: i.categories?.[0]?.name,
    price: Number(i.price ?? i.unit_price) || 0,
    quantity: Number(i.quantity) || 1,
});

const trackItems = (name, items, { currency = "uah", ...extra } = {}) => {
    const list = items.map(gaItem);
    track(name, {
        currency: currency.toUpperCase(),
        value: list.reduce((s, i) => s + i.price * i.quantity, 0),
        items: list,
        ...extra,
    });
};

// Reloading the confirmation page keeps history state, so each order is sent once.
const trackPurchase = (order) => {
    if (!order?.id) return;
    const sent = (read(PURCHASES_KEY) || "").split(",");
    if (!loaded || state.choice !== "granted" || sent.includes(order.id)) return;
    write(PURCHASES_KEY, [...sent.slice(-19), order.id].filter(Boolean).join(","));
    trackItems("purchase", order.items || [], {
        currency: order.currency_code,
        transaction_id: order.display_id ? String(order.display_id) : order.id,
        value: Number(order.total) || 0,
        tax: Number(order.tax_total) || 0,
        shipping: Number(order.shipping_total) || 0,
    });
};

// Sent to the backend only with consent, like everything else here.
const attributionMetadata = () => {
    if (state.choice !== "granted") return null;
    const a = getAttribution();
    return a ? Object.fromEntries(Object.entries(a).filter(([, v]) => v)) : null;
};

export { attributionMetadata, openConsent, setConsent, trackItems, trackPageView, trackPurchase, useConsent };
