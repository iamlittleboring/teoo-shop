import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { sdk } from "./medusa";

const AuthContext = createContext(null);

// Reads the JWT payload (no verification) to pick up the Google profile the
// backend embedded into the token on first OAuth sign-in.
const decodeJwtPayload = (token) => {
    try {
        const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
                .join("")
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
};

// Ties a Google return to the tab that started it: otherwise a crafted link could sign the visitor in to someone else's account.
const STATE_KEY = "teoo-google-state";

const AuthProvider = ({ children }) => {
    const [customer, setCustomer] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshCustomer = useCallback(async () => {
        try {
            const { customer: next } = await sdk.store.customer.retrieve();
            setCustomer(next);
            return next;
        } catch {
            setCustomer(null);
            return null;
        }
    }, []);

    useEffect(() => {
        sdk.store.customer
            .retrieve()
            .then(({ customer: next }) => setCustomer(next), () => setCustomer(null))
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
            await sdk.auth.register("customer", "emailpass", { email, password, turnstile_token });
            await sdk.store.customer.create({ email, first_name, last_name });
            // A refresh puts the new customer into the token; a second login would need a second captcha.
            await sdk.auth.refresh();
            // The account already exists here, so a failed opt-in must not look like a failed sign-up.
            if (reminders) await sdk.client.fetch("/store/customers/me/email-preferences", { method: "POST", body: { reminders: true } }).catch(() => {});
            return refreshCustomer();
        },
        [refreshCustomer]
    );

    const loginWithGoogle = useCallback(async () => {
        const result = await sdk.auth.login("customer", "google");
        if (result && typeof result === "object" && result.location) {
            sessionStorage.setItem(STATE_KEY, new URL(result.location).searchParams.get("state") || "");
            window.location.href = result.location;
        }
    }, []);

    // Google redirects back to /?google_return=1&code&state. On first sign-in the
    // custom oauth-link route links or creates the customer record.
    const completeGoogleLogin = useCallback(
        async (query) => {
            const state = sessionStorage.getItem(STATE_KEY);
            sessionStorage.removeItem(STATE_KEY);
            if (!state || state !== query.state) throw new Error("Google sign-in was not started in this tab");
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
        const { customer: next } = await sdk.store.customer.update(profile);
        setCustomer(next);
        return next;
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
        [customer, isLoading, login, register, loginWithGoogle, completeGoogleLogin, logout, deleteAccount, refreshCustomer, updateProfile]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => useContext(AuthContext);

export { AuthProvider, useAuth };
