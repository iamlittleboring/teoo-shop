import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router-dom";

import { AuthProvider, CartProvider, ThemeContextProvider } from "@shared/lib";

import router from "./router";
import { AppThemeProvider } from "./theme";

const App = () => {
    return (
        <ThemeContextProvider>
            <AppThemeProvider>
                <MotionConfig reducedMotion="user">
                    <AuthProvider>
                        <CartProvider>
                            <RouterProvider router={router} />
                        </CartProvider>
                    </AuthProvider>
                </MotionConfig>
            </AppThemeProvider>
        </ThemeContextProvider>
    );
};

export default App;
