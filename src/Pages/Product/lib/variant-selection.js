import { matchesOption } from "@entities/ProductCard";

// A product starts from its first in-stock variant.
const getInitialOptions = (product) => {
    const firstVariant = product.variants.find((variant) => variant.inStock) || product.variants[0];

    return Object.fromEntries((firstVariant?.options || []).map((option) => [option.title, option.value]));
};

// Whether some in-stock variant has this value together with the other chosen options.
const isOptionAvailable = (product, selected, title, value) => {
    return product.variants.some((variant) => {
        if (!variant.inStock || !matchesOption(variant, title, value)) {
            return false;
        }

        return Object.entries(selected).every(
            ([otherTitle, otherValue]) => otherTitle === title || !otherValue || matchesOption(variant, otherTitle, otherValue)
        );
    });
};

// Options stored on the cart line: the variant's own, or the chosen ones when the variant has none.
const getLineOptions = (product, variant, selected) => {
    if (variant.options.length) {
        return variant.options;
    }

    return product.options.map((option) => ({ title: option.title, value: selected[option.title] }));
};

export { getInitialOptions, getLineOptions, isOptionAvailable };
