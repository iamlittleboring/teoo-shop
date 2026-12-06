const LOCALES = { uk: "uk-UA", en: "en-GB", pl: "pl-PL" };

const formatPrice = (amount, lang, currency) =>
    new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);

const formatDate = (value, lang, options = { day: "numeric", month: "long", year: "numeric" }) =>
    new Date(value).toLocaleDateString(LOCALES[lang], { timeZone: "UTC", ...options });

export { formatDate, formatPrice };
