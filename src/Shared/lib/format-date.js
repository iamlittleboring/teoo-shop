import { INTL_LOCALES } from "./locales";

const DEFAULT_OPTIONS = { day: "numeric", month: "long", year: "numeric" };

export const formatDate = (value, lang, options = DEFAULT_OPTIONS) => {
    return new Date(value).toLocaleDateString(INTL_LOCALES[lang], { timeZone: "Europe/Kyiv", ...options });
};
