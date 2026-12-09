import { getAttribution } from "./attribution";
import { PURCHASES_KEY } from "./config";
import { isConsentGranted } from "./consent";
import { getPageLocation, gtag, isGtagLoaded } from "./gtag";
import { readStorage, writeStorage } from "./storage";

const canTrack = () => isGtagLoaded() && isConsentGranted();

const track = (name, params) => {
    if (canTrack()) {
        gtag("event", name, { page_location: getPageLocation(), ...params });
    }
};

const trackPageView = () => {
    track("page_view", { page_path: window.location.pathname, page_title: document.title });
};

// Items accept both mapped cart lines/products and raw Medusa order lines.
const toGaItem = (item) => ({
    item_id: item.productId || item.product_id || item.id,
    item_name: item.name || item.product_title,
    item_variant: item.optionsLabel || item.variant_title || undefined,
    item_category: item.categories?.[0]?.name,
    price: Number(item.price ?? item.unit_price) || 0,
    quantity: Number(item.quantity) || 1,
});

const trackItems = (name, items, { currency = "uah", ...extra } = {}) => {
    const gaItems = items.map(toGaItem);
    const value = gaItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    track(name, {
        currency: currency.toUpperCase(),
        value,
        items: gaItems,
        ...extra,
    });
};

// Reloading the confirmation page keeps history state, so each order is sent once.
const trackPurchase = (order) => {
    if (!order?.id) {
        return;
    }

    const sentOrderIds = (readStorage(PURCHASES_KEY) || "").split(",");

    if (!canTrack() || sentOrderIds.includes(order.id)) {
        return;
    }

    const lastSentIds = [...sentOrderIds.slice(-19), order.id].filter(Boolean);
    writeStorage(PURCHASES_KEY, lastSentIds.join(","));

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
    if (!isConsentGranted()) {
        return null;
    }

    const attribution = getAttribution();

    if (!attribution) {
        return null;
    }

    return Object.fromEntries(Object.entries(attribution).filter(([, value]) => value));
};

export { attributionMetadata, trackItems, trackPageView, trackPurchase };
