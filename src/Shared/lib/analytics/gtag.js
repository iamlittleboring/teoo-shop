import { externalReferrer, landingUtm } from "./attribution";
import { GA_ID, UTM_KEYS } from "./config";

// GA4 via gtag with Google Consent Mode v2 (basic mode): nothing loads from Google until the visitor accepts.
window.dataLayer = window.dataLayer || [];

// gtag.js only understands the `arguments` object, not plain arrays.
function gtag() {
    window.dataLayer.push(arguments);
}

gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
});

// Email and Google links carry one-time tokens and addresses in the query, so only UTMs of it may reach analytics.
const getPageLocation = () => {
    const params = [...new URLSearchParams(window.location.search)].filter(([key]) => UTM_KEYS.includes(key));
    const query = new URLSearchParams(params);
    const base = window.location.origin + window.location.pathname;

    if (query.size) {
        return `${base}?${query}`;
    }

    return base;
};

// The landing URL may be gone by the time consent arrives; pass its UTMs explicitly.
const getCampaignConfig = () => {
    if (!landingUtm.utm_source) {
        return {};
    }

    return {
        campaign_source: landingUtm.utm_source,
        campaign_medium: landingUtm.utm_medium,
        campaign_name: landingUtm.utm_campaign,
        campaign_term: landingUtm.utm_term,
        campaign_content: landingUtm.utm_content,
    };
};

let isLoaded = false;

const isGtagLoaded = () => isLoaded;

const loadGtag = () => {
    if (isLoaded || !GA_ID) {
        return;
    }

    isLoaded = true;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);

    gtag("js", new Date());
    // SPA: page_view is sent manually on every route change (see trackPageView).
    gtag("config", GA_ID, {
        send_page_view: false,
        page_location: getPageLocation(),
        page_referrer: externalReferrer,
        ...getCampaignConfig(),
    });
};

export { getPageLocation, gtag, isGtagLoaded, loadGtag };
