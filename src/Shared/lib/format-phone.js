// "067 123-45-67", "380671234567" and the like become "+380 67 123 45 67"; another country's number becomes "".
export const formatPhone = (value) => {
    const isForeignNumber = /^\s*\+(?!\s*380)/.test(value);

    if (isForeignNumber) {
        return "";
    }

    const digits = value
        .replace(/\D/g, "")
        .replace(/^(380|80|0)+/, "")
        .slice(0, 9);

    if (!digits) {
        return "";
    }

    const groups = ["+380", digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7)];

    return groups.filter(Boolean).join(" ");
};
