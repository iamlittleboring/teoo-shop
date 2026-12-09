import { useEffect, useMemo, useState } from "react";

import { darkTheme, lightTheme } from "@shared/config/styles";

import { ThemeContext } from "./theme-context";

const STORAGE_KEY = "teoo-theme";
const MODES = ["light", "dark", "system"];

const readMode = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (MODES.includes(stored)) {
            return stored;
        }

        return "system";
    } catch {
        return "system";
    }
};

const getDarkSchemeQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

const ThemeContextProvider = ({ children }) => {
    const [mode, setMode] = useState(readMode);
    const [isSystemDark, setIsSystemDark] = useState(() => getDarkSchemeQuery().matches);

    useEffect(() => {
        const darkSchemeQuery = getDarkSchemeQuery();

        const handleOnChange = (event) => {
            setIsSystemDark(event.matches);
        };

        darkSchemeQuery.addEventListener("change", handleOnChange);

        return () => {
            darkSchemeQuery.removeEventListener("change", handleOnChange);
        };
    }, []);

    let resolved = mode;

    if (mode === "system") {
        resolved = isSystemDark ? "dark" : "light";
    }

    useEffect(() => {
        document.documentElement.dataset.theme = resolved;

        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch {
            // storage unavailable: keep the in-memory choice
        }
    }, [mode, resolved]);

    const value = useMemo(
        () => ({
            mode,
            resolved,
            setMode,
            modes: MODES,
            theme: resolved === "dark" ? darkTheme : lightTheme,
        }),
        [mode, resolved]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export { ThemeContextProvider };
