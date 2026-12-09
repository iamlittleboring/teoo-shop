import { sdk } from "@shared/lib";

const RETRY_DELAY = 600;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Identical lookups share one promise; a failure is retried once, then evicted so a later call can try again.
const cache = new Map();

const fetchNovaPoshta = (path, query) => {
    const key = `${path}?${new URLSearchParams(query)}`;

    if (!cache.has(key)) {
        const request = () => sdk.client.fetch(path, { query });
        const promise = request().catch(() => wait(RETRY_DELAY).then(request));

        promise.catch(() => cache.delete(key));
        cache.set(key, promise);
    }

    return cache.get(key);
};

const getCities = (q) => fetchNovaPoshta("/store/nova-poshta/cities", { q });

const getStreets = (settlementRef, q) => fetchNovaPoshta("/store/nova-poshta/streets", { settlement_ref: settlementRef, q });

const getWarehouses = (query) => fetchNovaPoshta("/store/nova-poshta/warehouses", query);

export { getCities, getStreets, getWarehouses };
