import "@fontsource-variable/onest";
import { isRedirecting } from "./i18n";

import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { router } from "./app/router";
import { AuthProvider } from "./lib/auth";
import { CartProvider } from "./lib/cart";
import { resolveRegionId } from "./lib/medusa";
import { AppThemeProvider } from "./theme/ThemeProvider";

// After a deploy an open tab asks for page files that no longer exist; a reload gets the new ones.
// Once a minute at most, so a file that is really missing shows the error screen instead of a reload loop.
const RELOAD_KEY = "teoo-reloaded-at";
window.addEventListener("vite:preloadError", (event) => {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY)) < 60_000) return;
    sessionStorage.setItem(RELOAD_KEY, Date.now());
    event.preventDefault();
    window.location.reload();
});

// On the way to the visitor's language nothing may start: an email link's one-time token would be spent here.
if (!isRedirecting) {
    resolveRegionId().catch(() => {});
    createRoot(document.getElementById("root")).render(
        <StrictMode>
            <AppThemeProvider>
                <MotionConfig reducedMotion="user">
                    <AuthProvider>
                        <CartProvider>
                            <RouterProvider router={router} />
                        </CartProvider>
                    </AuthProvider>
                </MotionConfig>
            </AppThemeProvider>
        </StrictMode>
    );
}
