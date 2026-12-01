const readAmount = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
};

const LOCALES = { uk: "uk-UA", en: "en-GB", pl: "pl-PL" };

const formatPrice = (amount, lang = "uk", currency = "UAH") => {
    try {
        return new Intl.NumberFormat(LOCALES[lang] || lang, {
            style: "currency",
            currency: (currency || "UAH").toUpperCase(),
            maximumFractionDigits: 0,
        }).format(readAmount(amount));
    } catch {
        return `${readAmount(amount)} ${currency}`;
    }
};

const formatDate = (value, lang = "uk", options = { day: "numeric", month: "long", year: "numeric" }) => {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    return date.toLocaleDateString(LOCALES[lang] || lang, { timeZone: "UTC", ...options });
};

export { formatDate, formatPrice, readAmount };
