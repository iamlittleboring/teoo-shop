import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ThemeProvider as SCThemeProvider } from "styled-components";

import { GlobalStyle } from "./GlobalStyle";
import { dark, light } from "./tokens";

const STORAGE_KEY = "teoo-theme";
const MODES = ["light", "dark", "system"];
const ThemeModeContext = createContext(null);

const readMode = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return MODES.includes(stored) ? stored : "system";
    } catch {
        return "system";
    }
};

const query = () => window.matchMedia("(prefers-color-scheme: dark)");

const AppThemeProvider = ({ children }) => {
    const [mode, setMode] = useState(readMode);
    const [systemDark, setSystemDark] = useState(() => query().matches);

    useEffect(() => {
        const mq = query();
        const onChange = (event) => setSystemDark(event.matches);
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);

    const resolved = mode === "system" ? (systemDark ? "dark" : "light") : mode;

    useEffect(() => {
        document.documentElement.dataset.theme = resolved;
        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch {
            // storage unavailable: keep the in-memory choice
        }
    }, [mode, resolved]);

    const value = useMemo(() => ({ mode, resolved, setMode, modes: MODES }), [mode, resolved]);

    return (
        <ThemeModeContext.Provider value={value}>
            <SCThemeProvider theme={resolved === "dark" ? dark : light}>
                <GlobalStyle />
                {children}
            </SCThemeProvider>
        </ThemeModeContext.Provider>
    );
};

const useThemeMode = () => useContext(ThemeModeContext);

export { AppThemeProvider, useThemeMode };
