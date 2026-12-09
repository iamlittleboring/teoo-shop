import { INTL_LOCALES } from "./locales";

export const formatPrice = (amount, lang, currency) => {
    const fractionDigits = Number.isInteger(Number(amount)) ? 0 : 2;

    return new Intl.NumberFormat(INTL_LOCALES[lang], {
        style: "currency",
        currency,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: 2,
    }).format(amount);
};
