export const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

let scriptPromise;

// The Cloudflare script loads once per visit; a failed load may be retried.
export const loadTurnstile = () => {
    if (scriptPromise) {
        return scriptPromise;
    }

    scriptPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.onload = () => resolve(window.turnstile);
        script.onerror = () => {
            scriptPromise = undefined;
            reject(new Error("Turnstile failed to load"));
        };
        document.head.append(script);
    });

    return scriptPromise;
};
