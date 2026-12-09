import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { sdk } from "@shared/lib/medusa";

import en from "./locales/en";
import pl from "./locales/pl";
import uk from "./locales/uk";

const STORAGE_KEY = "teoo-shop-language";

const LANGUAGES = [
    { code: "uk", label: "UA", name: "Українська" },
    { code: "en", label: "EN", name: "English" },
    { code: "pl", label: "PL", name: "Polski" },
];

const DEFAULT_LANG = "uk";
const LANGUAGE_CODES = LANGUAGES.map((language) => language.code);

// Product translations in Medusa are keyed by full locale codes.
const MEDUSA_LOCALES = {
    uk: "uk-UA",
    en: "en-GB",
    pl: "pl-PL",
};

// The language lives in the URL ("/en/shop", "/pl/shop"; Ukrainian has no prefix),
// so every translated page has its own indexable address.
const getLanguageFromPath = (path) => {
    const segment = path.split("/")[1];

    if (segment !== DEFAULT_LANG && LANGUAGE_CODES.includes(segment)) {
        return segment;
    }

    return DEFAULT_LANG;
};

const getPrefix = (lang) => {
    if (lang === DEFAULT_LANG) {
        return "";
    }

    return `/${lang}`;
};

// `path` is relative to the language prefix, e.g. "/shop" -> "/en/shop", "/" -> "/en".
const localizedPath = (lang, path) => {
    const prefix = getPrefix(lang);

    if (prefix && path === "/") {
        return prefix;
    }

    return prefix + path;
};

const readStoredLanguage = () => {
    try {
        return localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
};

const rememberLanguage = (lang) => {
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        // storage unavailable
    }
};

const LANG = getLanguageFromPath(window.location.pathname);
const BASENAME = getPrefix(LANG) || "/";

const { pathname, search, hash } = window.location;
const unprefixedPath = pathname.slice(getPrefix(LANG).length) || "/";

// Only an explicit earlier choice redirects; crawlers keep no storage, so they always get the URL's language.
const storedLanguage = readStoredLanguage();
const isRedirecting =
    LANG === DEFAULT_LANG &&
    Boolean(storedLanguage) &&
    storedLanguage !== DEFAULT_LANG &&
    LANGUAGE_CODES.includes(storedLanguage);

if (isRedirecting) {
    window.location.replace(localizedPath(storedLanguage, unprefixedPath) + search + hash);
}

i18n.use(initReactI18next).init({
    resources: {
        uk: { translation: uk },
        en: { translation: en },
        pl: { translation: pl },
    },
    lng: LANG,
    fallbackLng: DEFAULT_LANG,
    interpolation: { escapeValue: false },
});

document.documentElement.lang = LANG;
sdk.setLocale(MEDUSA_LOCALES[LANG]);

export { BASENAME, isRedirecting, LANG, LANGUAGES, localizedPath, rememberLanguage };
export default i18n;
