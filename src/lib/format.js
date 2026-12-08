const LOCALES = { uk: "uk-UA", en: "en-GB", pl: "pl-PL" };

const formatPrice = (amount, lang, currency) =>
    new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency, minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2, maximumFractionDigits: 2 }).format(amount);

const formatDate = (value, lang, options = { day: "numeric", month: "long", year: "numeric" }) =>
    new Date(value).toLocaleDateString(LOCALES[lang], { timeZone: "Europe/Kyiv", ...options });

export { formatDate, formatPrice };

// "067 123-45-67", "380671234567" and the like become "+380 67 123 45 67"; another country's number becomes "".
export const formatPhone = (value) => {
    if (/^\s*\+(?!\s*380)/.test(value)) return "";
    const d = value.replace(/\D/g, "").replace(/^(380|80|0)+/, "").slice(0, 9);
    return d && ["+380", d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7)].filter(Boolean).join(" ");
};
