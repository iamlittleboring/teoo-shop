import { isSizeOption } from "@entities/ProductCard";

import { SIZE_ORDER } from "../config";

const getSizeRank = (size) => {
    const index = SIZE_ORDER.indexOf(size.toUpperCase());

    return index < 0 ? SIZE_ORDER.length : index;
};

const bySize = (a, b) => {
    return getSizeRank(a) - getSizeRank(b) || a.localeCompare(b, undefined, { numeric: true });
};

const getVariantSizes = (variant) => {
    return variant.options.filter((option) => isSizeOption(option.title)).map((option) => option.value);
};

export { bySize, getVariantSizes };
