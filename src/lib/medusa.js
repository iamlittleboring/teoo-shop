import Medusa from "@medusajs/js-sdk";

const sdk = new Medusa({
    baseUrl: import.meta.env.VITE_MEDUSA_BACKEND_URL,
    publishableKey: import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY,
    auth: { type: "jwt", jwtTokenStorageMethod: "local" },
});

let regionPromise;

// The store has one region; it is looked up once per session.
const resolveRegionId = () => {
    if (!regionPromise) {
        regionPromise = sdk.store.region.list({ limit: 1 }).then(({ regions }) => regions[0].id);
        regionPromise.catch(() => (regionPromise = undefined));
    }
    return regionPromise;
};

export { resolveRegionId, sdk };
