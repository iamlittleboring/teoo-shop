import { sdk } from "@shared/lib";

import { ORDER_FIELDS, ORDERS_PAGE_SIZE } from "../config";

const PREFERENCES_URL = "/store/customers/me/email-preferences";

const verifyEmail = (email, token) => {
    return sdk.client.fetch("/store/customers/verify-email", { method: "POST", body: { email, token } });
};

const getOrders = (pages) => {
    return sdk.store.order.list({ limit: ORDERS_PAGE_SIZE * pages, fields: ORDER_FIELDS, order: "-created_at" });
};

// Live Nova Poshta status; null when it cannot be had, so the carrier link stays the fallback.
const getOrderTracking = (orderId) => {
    return sdk.client.fetch(`/store/customers/me/orders/${orderId}/tracking`).catch(() => null);
};

const getEmailPreferences = () => {
    return sdk.client.fetch(PREFERENCES_URL);
};

const setEmailPreference = (topic, value) => {
    return sdk.client.fetch(PREFERENCES_URL, { method: "POST", body: { [topic]: value } });
};

const requestPasswordReset = (email, turnstileToken) => {
    return sdk.auth.resetPassword("customer", "emailpass", { identifier: email, turnstile_token: turnstileToken });
};

const updatePassword = (email, password, token) => {
    return sdk.auth.updateProvider("customer", "emailpass", { email, password }, token);
};

export {
    getEmailPreferences,
    getOrders,
    getOrderTracking,
    requestPasswordReset,
    setEmailPreference,
    updatePassword,
    verifyEmail,
};
