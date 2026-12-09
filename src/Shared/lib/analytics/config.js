// Without VITE_GA_MEASUREMENT_ID nothing loads at all.
export const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || "";

export const CONSENT_KEY = "teoo-consent";
export const ATTRIBUTION_KEY = "teoo-attribution";
export const PURCHASES_KEY = "teoo-ga-purchases";

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
