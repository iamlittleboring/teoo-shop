import Medusa from "@medusajs/js-sdk";

const BACKEND_URL = import.meta.env.VITE_MEDUSA_BACKEND_URL || "http://127.0.0.1:9000";
const PUBLISHABLE_KEY = import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY || "";
const REGION_ID = import.meta.env.VITE_MEDUSA_REGION_ID || "";

const sdk = new Medusa({
    baseUrl: BACKEND_URL,
    publishableKey: PUBLISHABLE_KEY,
    auth: { type: "jwt", jwtTokenStorageMethod: "local" },
});

let regionPromise;

// Without VITE_MEDUSA_REGION_ID the first region is looked up once and reused.
const resolveRegionId = () => {
    if (REGION_ID) return Promise.resolve(REGION_ID);
    if (!regionPromise) {
        regionPromise = sdk.store.region.list({ limit: 1 }).then(({ regions = [] }) => {
            if (!regions[0]?.id) throw new Error("No store regions available");
            return regions[0].id;
        });
        regionPromise.catch(() => {
            regionPromise = undefined;
        });
    }
    return regionPromise;
};

export { resolveRegionId, sdk };
