import { sdk } from "@shared/lib";

export const subscribeToNewsletter = ({ email, turnstileToken }) => {
    return sdk.client.fetch("/store/newsletter", {
        method: "POST",
        body: { email: email.trim(), turnstile_token: turnstileToken },
    });
};
