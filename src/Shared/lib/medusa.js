import Medusa from "@medusajs/js-sdk";

import { MEDUSA_BACKEND_URL, MEDUSA_PUBLISHABLE_KEY } from "@shared/config/medusa";

const sdk = new Medusa({
    baseUrl: MEDUSA_BACKEND_URL,
    publishableKey: MEDUSA_PUBLISHABLE_KEY,
    // An httpOnly session cookie on the API domain: scripts on the page can't read it, unlike a token in localStorage.
    auth: {
        type: "session",
    },
});

// The token from before the switch to sessions is no longer used.
try {
    localStorage.removeItem("medusa_auth_token");
} catch {
    // storage blocked: nothing to clean up
}

let regionIdPromise;

// The store has one region; it is looked up once per session.
const resolveRegionId = () => {
    if (!regionIdPromise) {
        regionIdPromise = sdk.store.region.list({ limit: 1 }).then(({ regions }) => regions[0].id);
        regionIdPromise.catch(() => {
            regionIdPromise = undefined;
        });
    }

    return regionIdPromise;
};

export { resolveRegionId, sdk };
