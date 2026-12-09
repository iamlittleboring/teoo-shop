import { useSyncExternalStore } from "react";

import { CONSENT_KEY } from "./config";
import { readStorage } from "./storage";

// Consent store shared by the banner and the footer link.
let consentState = { choice: readStorage(CONSENT_KEY), open: false };
const listeners = new Set();

const updateConsentState = (patch) => {
    consentState = { ...consentState, ...patch };
    listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
};

const getConsentState = () => consentState;

const isConsentGranted = () => consentState.choice === "granted";

const useConsent = () => useSyncExternalStore(subscribe, getConsentState);

const openConsent = () => {
    updateConsentState({ open: true });
};

export { isConsentGranted, openConsent, updateConsentState, useConsent };
