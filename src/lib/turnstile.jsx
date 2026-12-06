import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { TurnstileBox } from "./turnstile.styled";
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

let scriptPromise;
const loadTurnstile = () =>
    (scriptPromise ||= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.onload = () => resolve(window.turnstile);
        script.onerror = () => {
            scriptPromise = undefined;
            reject(new Error("Turnstile failed to load"));
        };
        document.head.append(script);
    }));

const Widget = ({ action, onToken }) => {
    const ref = useRef(null);
    const { i18n } = useTranslation();
    useEffect(() => {
        let alive = true;
        let id;
        loadTurnstile().then(
            (turnstile) => {
                if (!alive) return;
                id = turnstile.render(ref.current, {
                    sitekey: SITE_KEY,
                    action,
                    language: i18n.language,
                    callback: onToken,
                    "expired-callback": () => onToken(""),
                    "error-callback": () => onToken(""),
                });
            },
            () => {}
        );
        return () => {
            alive = false;
            if (id !== undefined) window.turnstile?.remove(id);
        };
        // Rendered once per mount; a new token comes from remounting (see refresh).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <TurnstileBox ref={ref} />;
};

// Cloudflare Turnstile for a form; `action` must match the backend route's requireTurnstile(action). Tokens are single-use, so call `refresh` after every submit.
// Without VITE_TURNSTILE_SITE_KEY (local dev) there is no widget and `ready` is always true.
const useTurnstile = (action) => {
    const [state, setState] = useState({ round: 0, token: "" });
    if (!SITE_KEY) return { widget: null, token: "", ready: true, refresh: () => {} };
    return {
        widget: <Widget key={state.round} action={action} onToken={(token) => setState((s) => ({ ...s, token }))} />,
        token: state.token,
        ready: Boolean(state.token),
        refresh: () => setState((s) => ({ round: s.round + 1, token: "" })),
    };
};

export { useTurnstile };
