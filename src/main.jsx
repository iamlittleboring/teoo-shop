import "@fontsource-variable/onest";
import { isRedirecting } from "@shared/config/i18n";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { resolveRegionId } from "@shared/lib";

import App from "./App";

// After a deploy an open tab asks for page files that no longer exist; a reload gets the new ones.
// Once a minute at most, so a file that is really missing shows the error screen instead of a reload loop.
const RELOAD_KEY = "teoo-reloaded-at";
const RELOAD_INTERVAL = 60_000;

window.addEventListener("vite:preloadError", (event) => {
    const lastReload = Number(sessionStorage.getItem(RELOAD_KEY));

    if (Date.now() - lastReload < RELOAD_INTERVAL) {
        return;
    }

    sessionStorage.setItem(RELOAD_KEY, Date.now());
    event.preventDefault();
    window.location.reload();
});

// On the way to the visitor's language nothing may start: an email link's one-time token would be spent here.
if (!isRedirecting) {
    resolveRegionId().catch(() => {});

    createRoot(document.getElementById("root")).render(
        <StrictMode>
            <App />
        </StrictMode>
    );
}
