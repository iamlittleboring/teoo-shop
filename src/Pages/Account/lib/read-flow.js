const getFlowType = (params) => {
    if (params.get("reset-password") === "confirm") {
        return "reset-confirm";
    }

    if (params.get("verify-email") === "confirm") {
        return "verify";
    }

    if (params.get("google_return") === "1") {
        return "google";
    }

    return null;
};

// The email/Google link this page was opened from, if any.
export const readFlow = (params) => ({
    type: getFlowType(params),
    email: params.get("email") || "",
    token: params.get("token") || "",
    code: params.get("code"),
    state: params.get("state"),
});
