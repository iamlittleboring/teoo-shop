import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { sdk } from "../lib/medusa";
import en from "./en";
import pl from "./pl";
import uk from "./uk";

const STORAGE_KEY = "teoo-shop-language";
const LANGUAGES = [
    { code: "uk", label: "UA", name: "Українська" },
    { code: "en", label: "EN", name: "English" },
    { code: "pl", label: "PL", name: "Polski" },
];
const DEFAULT_LANG = "uk";
const codes = LANGUAGES.map((l) => l.code);
// Product translations in Medusa are keyed by full locale codes.
const MEDUSA_LOCALES = { uk: "uk-UA", en: "en-GB", pl: "pl-PL" };

// The language lives in the URL ("/en/shop", "/pl/shop"; Ukrainian has no prefix),
// so every translated page has its own indexable address.
const langFromPath = (path) => {
    const seg = path.split("/")[1];
    return seg !== DEFAULT_LANG && codes.includes(seg) ? seg : DEFAULT_LANG;
};
const prefixOf = (lang) => (lang === DEFAULT_LANG ? "" : `/${lang}`);
// `path` is relative to the language prefix, e.g. "/shop" -> "/en/shop", "/" -> "/en".
const localizedPath = (lang, path) => {
    const prefix = prefixOf(lang);
    return prefix && path === "/" ? prefix : prefix + path;
};

const readStored = () => {
    try {
        return localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
};
const store = (lang) => {
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        // storage unavailable
    }
};

const LANG = langFromPath(window.location.pathname);
const BASENAME = prefixOf(LANG) || "/";
const { pathname, search, hash } = window.location;
const unprefixed = pathname.slice(prefixOf(LANG).length) || "/";

// Only an explicit earlier choice redirects; crawlers keep no storage, so they always get the URL's language.
const stored = readStored();
if (LANG === DEFAULT_LANG && stored && stored !== DEFAULT_LANG && codes.includes(stored)) {
    window.location.replace(localizedPath(stored, unprefixed) + search + hash);
}

i18n.use(initReactI18next).init({
    resources: { uk: { translation: uk }, en: { translation: en }, pl: { translation: pl } },
    lng: LANG,
    fallbackLng: DEFAULT_LANG,
    interpolation: { escapeValue: false },
});
document.documentElement.lang = LANG;
sdk.setLocale(MEDUSA_LOCALES[LANG]);

// The router's basename is fixed per page load, so switching reloads at the same page in the other language.
const switchLanguage = (lang) => {
    if (lang === LANG || !codes.includes(lang)) return;
    store(lang);
    const current = window.location.pathname.slice(prefixOf(LANG).length) || "/";
    window.location.assign(localizedPath(lang, current) + window.location.search + window.location.hash);
};

export { BASENAME, LANG, LANGUAGES, localizedPath, switchLanguage };
export default i18n;
