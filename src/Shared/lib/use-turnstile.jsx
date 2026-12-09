import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";
import Turnstile from "@shared/ui/Turnstile";

import { TURNSTILE_SITE_KEY } from "./turnstile";

const NO_CAPTCHA = { widget: null, token: "", ready: true, refresh: () => {} };

// Cloudflare Turnstile for a form; `action` must match the backend route's requireTurnstile(action).
// Tokens are single-use, so call `refresh` after every submit.
// Without VITE_TURNSTILE_SITE_KEY (local dev) there is no widget and `ready` is always true.
const useTurnstile = (action) => {
    const { t } = useTranslation();
    const [state, setState] = useState({ round: 0, token: "", failed: false });

    if (!TURNSTILE_SITE_KEY) {
        return NO_CAPTCHA;
    }

    const refresh = () => {
        setState((current) => ({ round: current.round + 1, token: "", failed: false }));
    };

    const handleOnToken = (token) => {
        setState((current) => ({ ...current, token }));
    };

    const handleOnFail = () => {
        setState((current) => ({ ...current, token: "", failed: true }));
    };

    let widget = <Turnstile key={state.round} action={action} onToken={handleOnToken} onFail={handleOnFail} />;

    if (state.failed) {
        widget = (
            <Notice tone="error">
                {t("errors.captcha")}{" "}
                <Button $variant="ghost" $size="s" onClick={refresh}>
                    {t("commerce.retry")}
                </Button>
            </Notice>
        );
    }

    return {
        widget,
        token: state.token,
        ready: Boolean(state.token),
        refresh,
    };
};

export { useTurnstile };
