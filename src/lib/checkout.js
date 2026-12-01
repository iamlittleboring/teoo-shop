import { sdk } from "./medusa";

const listShippingOptions = async (cartId) => {
    const { shipping_options } = await sdk.store.fulfillment.listCartOptions({ cart_id: cartId });
    return shipping_options || [];
};

const listPaymentProviders = async (regionId) => {
    const { payment_providers } = await sdk.store.payment.listPaymentProviders({ region_id: regionId });
    return payment_providers || [];
};

// [custom] Nova Poshta lookups. `configured: false` means the backend has no API
// key, and the picker falls back to manual entry.
// Identical lookups share one in-flight/settled promise: the NP proxy answers
// 502 to bursts of concurrent identical requests. Failures are retried once and
// then evicted so a later call can try again.
const npCache = new Map();
const npFetch = (path, query) => {
    const key = `${path}?${new URLSearchParams(query)}`;
    if (!npCache.has(key)) {
        const request = () => sdk.client.fetch(path, { query });
        const promise = request().catch(() => new Promise((r) => setTimeout(r, 600)).then(request));
        promise.catch(() => npCache.delete(key));
        npCache.set(key, promise);
    }
    return npCache.get(key);
};

const npCities = (q) => npFetch("/store/nova-poshta/cities", { q });
const npWarehouses = (cityRef, type) => npFetch("/store/nova-poshta/warehouses", { city_ref: cityRef, type });
const npStreets = (settlementRef, q) => npFetch("/store/nova-poshta/streets", { settlement_ref: settlementRef, q });

const COD_PROVIDER = "pp_cash-on-delivery_default";

const PROVIDER_KEYS = {
    pp_system_default: "system",
    pp_stripe_stripe: "stripe",
    "pp_plata-by-mono_default": "mono",
    [COD_PROVIDER]: "cod",
};

// Nova Poshta's own COD fee (NovaPay tariff: 1% + 10 UAH). Collected by the
// carrier, never by the site, so it is shown on top of the cart total.
const codFee = (amount) => Math.round(Number(amount || 0) * 0.01 + 10);

const NP_LOCATION_TYPES = { "np-warehouse": "warehouse", "np-postomat": "postomat", "np-courier": "courier" };

const carrierOf = (option) => {
    const code = option?.type?.code || "";
    if (code.startsWith("np-")) return "novaPoshta";
    if (code.startsWith("ukrposhta-")) return "ukrposhta";
    return "standard";
};

export {
    carrierOf,
    COD_PROVIDER,
    codFee,
    listPaymentProviders,
    listShippingOptions,
    NP_LOCATION_TYPES,
    npCities,
    npStreets,
    npWarehouses,
    PROVIDER_KEYS,
};
