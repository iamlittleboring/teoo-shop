import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./en";
import pl from "./pl";
import uk from "./uk";

const STORAGE_KEY = "teoo-shop-language";
const LANGUAGES = [
    { code: "uk", label: "UA", name: "Українська" },
    { code: "en", label: "EN", name: "English" },
    { code: "pl", label: "PL", name: "Polski" },
];
const codes = LANGUAGES.map((l) => l.code);

const initial = (() => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (codes.includes(stored)) return stored;
    } catch {
        // storage unavailable
    }
    const browser = navigator.language?.slice(0, 2);
    return codes.includes(browser) ? browser : "uk";
})();

i18n.use(initReactI18next).init({
    resources: { uk: { translation: uk }, en: { translation: en }, pl: { translation: pl } },
    lng: initial,
    fallbackLng: "uk",
    interpolation: { escapeValue: false },
});

const syncDocument = (lng) => {
    document.documentElement.lang = lng;
    try {
        localStorage.setItem(STORAGE_KEY, lng);
    } catch {
        // storage unavailable
    }
};
syncDocument(initial);
i18n.on("languageChanged", syncDocument);

export { LANGUAGES };
export default i18n;
