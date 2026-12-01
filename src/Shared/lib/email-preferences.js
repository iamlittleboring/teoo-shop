import { sdk } from "./medusa";
export const getEmailPreferences = () => sdk.client.fetch("/store/customers/me/email-preferences");
export const setEmailPreferences = (preferences) => sdk.client.fetch("/store/customers/me/email-preferences", { method: "POST", body: preferences });
