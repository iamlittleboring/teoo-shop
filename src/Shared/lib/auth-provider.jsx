import { useCallback, useEffect, useMemo, useState } from "react";

import { AuthContext } from "./auth-context";
import { decodeJwtPayload } from "./decode-jwt-payload";
import { sdk } from "./medusa";

// Ties a Google return to the tab that started it: otherwise a crafted link could sign the visitor in to someone else's account.
const GOOGLE_STATE_KEY = "teoo-google-state";

const AuthProvider = ({ children }) => {
    const [customer, setCustomer] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshCustomer = useCallback(async () => {
        try {
            const response = await sdk.store.customer.retrieve();
            setCustomer(response.customer);
            return response.customer;
        } catch {
            setCustomer(null);
            return null;
        }
    }, []);

    useEffect(() => {
        sdk.store.customer
            .retrieve()
            .then(
                (response) => setCustomer(response.customer),
                () => setCustomer(null)
            )
            .finally(() => setIsLoading(false));
    }, []);

    const login = useCallback(
        async ({ email, password, turnstile_token }) => {
            await sdk.auth.login("customer", "emailpass", { email, password, turnstile_token });
            return refreshCustomer();
        },
        [refreshCustomer]
    );

    const register = useCallback(
        async ({ email, password, first_name, last_name, reminders, turnstile_token }) => {
            const token = await sdk.auth.register("customer", "emailpass", { email, password, turnstile_token });
            // Not signed in yet: until the customer exists the token has no actor, so it goes in the header.
            const authHeaders = { Authorization: `Bearer ${token}` };
            await sdk.store.customer.create({ email, first_name, last_name }, {}, authHeaders);
            // The refreshed token carries the new customer and opens the session; a second login would need a second captcha.
            await sdk.auth.refresh(authHeaders);

            // The account already exists here, so a failed opt-in must not look like a failed sign-up.
            if (reminders) {
                await sdk.client
                    .fetch("/store/customers/me/email-preferences", { method: "POST", body: { reminders: true } })
                    .catch(() => {});
            }

            return refreshCustomer();
        },
        [refreshCustomer]
    );

    const loginWithGoogle = useCallback(async () => {
        const result = await sdk.auth.login("customer", "google");

        if (!result || typeof result !== "object" || !result.location) {
            return;
        }

        const state = new URL(result.location).searchParams.get("state") || "";
        sessionStorage.setItem(GOOGLE_STATE_KEY, state);
        window.location.href = result.location;
    }, []);

    // Google redirects back to /?google_return=1&code&state. On first sign-in the
    // custom oauth-link route links or creates the customer record.
    const completeGoogleLogin = useCallback(
        async (query) => {
            const savedState = sessionStorage.getItem(GOOGLE_STATE_KEY);
            sessionStorage.removeItem(GOOGLE_STATE_KEY);

            if (!savedState || savedState !== query.state) {
                throw new Error("Google sign-in was not started in this tab");
            }

            const token = await sdk.auth.callback("customer", "google", query);

            try {
                await sdk.store.customer.retrieve();
            } catch {
                const profile = decodeJwtPayload(token)?.user_metadata || {};

                await sdk.client.fetch("/store/customers/oauth-link", {
                    method: "POST",
                    body: {
                        email: profile.email,
                        first_name: profile.given_name || undefined,
                        last_name: profile.family_name || undefined,
                    },
                });
                // A refresh puts the linked customer into the token.
                await sdk.auth.refresh();
            }

            return refreshCustomer();
        },
        [refreshCustomer]
    );

    const logout = useCallback(async () => {
        await sdk.auth.logout();
        setCustomer(null);
    }, []);

    const deleteAccount = useCallback(async () => {
        await sdk.client.fetch("/store/customers/me", { method: "DELETE" });
        await sdk.auth.logout();
        setCustomer(null);
    }, []);

    const updateProfile = useCallback(async (profile) => {
        const response = await sdk.store.customer.update(profile);
        setCustomer(response.customer);
        return response.customer;
    }, []);

    const value = useMemo(
        () => ({
            customer,
            isAuthenticated: Boolean(customer),
            isLoading,
            login,
            register,
            loginWithGoogle,
            completeGoogleLogin,
            logout,
            deleteAccount,
            refreshCustomer,
            updateProfile,
        }),
        [
            customer,
            isLoading,
            login,
            register,
            loginWithGoogle,
            completeGoogleLogin,
            logout,
            deleteAccount,
            refreshCustomer,
            updateProfile,
        ]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthProvider };
