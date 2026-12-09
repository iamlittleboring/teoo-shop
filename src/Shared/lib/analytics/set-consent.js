import { forgetAttribution, saveAttribution } from "./attribution";
import { CONSENT_KEY } from "./config";
import { isConsentGranted, updateConsentState } from "./consent";
import { gtag, isGtagLoaded, loadGtag } from "./gtag";
import { writeStorage } from "./storage";
import { trackPageView } from "./track";

const deleteGaCookies = () => {
    const hostParts = window.location.hostname.split(".");
    const domains = ["", ...hostParts.map((_, index) => `; domain=.${hostParts.slice(index).join(".")}`)];

    document.cookie
        .split("; ")
        .map((cookie) => cookie.split("=")[0])
        .filter((name) => /^_ga(_|$)/.test(name))
        .forEach((name) => {
            domains.forEach((domain) => {
                document.cookie = `${name}=; max-age=0; path=/${domain}`;
            });
        });
};

const grantAnalytics = () => {
    gtag("consent", "update", { analytics_storage: "granted" });
    saveAttribution();
    loadGtag();
};

const setConsent = (choice) => {
    writeStorage(CONSENT_KEY, choice);
    updateConsentState({ choice, open: false });

    if (choice !== "granted") {
        // gtag.js stays loaded until reload after a revoke, but `track` sends nothing more.
        gtag("consent", "update", { analytics_storage: "denied" });
        forgetAttribution();
        deleteGaCookies();
        return;
    }

    const isFirstLoad = !isGtagLoaded();
    grantAnalytics();

    if (isFirstLoad) {
        trackPageView();
    }
};

if (isConsentGranted()) {
    grantAnalytics();
}

export { setConsent };
