// The message for a failed login or registration.
export const getAuthError = (t, error, mode) => {
    const message = String(error?.message || "").toLowerCase();

    if (mode === "register" && (message.includes("exist") || error?.status === 409)) {
        return t("account.errors.exists");
    }

    const isInvalidLogin = error?.status === 401 || message.includes("invalid") || message.includes("unauthorized");

    if (mode === "login" && isInvalidLogin) {
        return t("account.errors.invalid");
    }

    return t("account.errors.generic");
};
