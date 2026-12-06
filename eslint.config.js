import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
    globalIgnores(["dist"]),
    {
        files: ["**/*.{js,jsx}"],
        extends: [js.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        rules: {
            // Resetting local state when fetched data or the route changes is intentional here.
            "react-hooks/set-state-in-effect": "warn",
        },
    },
    {
        // Styled-component modules and providers export components plus hooks/constants.
        files: ["src/ui/**", "src/theme/**", "src/lib/**", "src/i18n/**", "src/app/router.jsx"],
        rules: { "react-refresh/only-export-components": "off" },
    },
    {
        // Build config runs in Node; worker/ runs on Cloudflare Workers.
        files: ["vite.config.js", "scripts/**"],
        languageOptions: { globals: globals.node },
    },
    {
        files: ["worker/**"],
        languageOptions: { globals: globals.serviceworker },
    },
]);
