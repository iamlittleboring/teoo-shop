import "@fontsource-variable/onest";
import "./i18n";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { router } from "./app/router";
import { AuthProvider } from "./lib/auth";
import { CartProvider } from "./lib/cart";
import { AppThemeProvider } from "./theme/ThemeProvider";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <AppThemeProvider>
            <AuthProvider>
                <CartProvider>
                    <RouterProvider router={router} />
                </CartProvider>
            </AuthProvider>
        </AppThemeProvider>
    </StrictMode>
);
