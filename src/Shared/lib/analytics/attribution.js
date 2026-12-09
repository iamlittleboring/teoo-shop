import { ATTRIBUTION_KEY, UTM_KEYS } from "./config";
import { readStorage, removeStorage, writeStorage } from "./storage";

const readExternalReferrer = () => {
    try {
        if (!document.referrer) {
            return "";
        }

        const url = new URL(document.referrer);

        if (url.host === window.location.host) {
            return "";
        }

        return url.origin + url.pathname;
    } catch {
        return "";
    }
};

// Captured before the router can drop the query string, so UTMs survive
// in-app navigation even when consent is given a few pages later.
const landingQuery = new URLSearchParams(window.location.search);

const landingUtm = Object.fromEntries(
    UTM_KEYS.filter((key) => landingQuery.get(key)).map((key) => [key, landingQuery.get(key).slice(0, 200)])
);

const externalReferrer = readExternalReferrer();

const landingAttribution = {
    ...landingUtm,
    referrer: externalReferrer,
    landing_page: window.location.pathname,
    first_visit_at: new Date().toISOString(),
};

const getAttribution = () => {
    try {
        return JSON.parse(readStorage(ATTRIBUTION_KEY)) || null;
    } catch {
        return null;
    }
};

// First touch wins, except that a campaign visit replaces a stored visit without UTMs.
const saveAttribution = () => {
    const stored = getAttribution();
    const isCampaignOverPlainVisit = stored && !stored.utm_source && landingUtm.utm_source;

    if (!stored || isCampaignOverPlainVisit) {
        writeStorage(ATTRIBUTION_KEY, JSON.stringify(landingAttribution));
    }
};

const forgetAttribution = () => {
    removeStorage(ATTRIBUTION_KEY);
};

export { externalReferrer, forgetAttribution, getAttribution, landingUtm, saveAttribution };
