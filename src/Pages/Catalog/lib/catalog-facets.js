import { bySize, getVariantSizes } from "./sizes";

const uniqueBy = (items, getKey) => {
    const map = new Map();

    items.forEach((item) => map.set(getKey(item), item));

    return [...map.values()];
};

// Categories, collections, types and sizes found in the catalog, for the chips and filters.
export const getCatalogFacets = (products) => {
    const categories = uniqueBy(
        products.flatMap((product) => product.categories),
        (category) => category.handle
    );

    const collections = uniqueBy(
        products.map((product) => product.collection).filter(Boolean),
        (collection) => collection.handle
    );

    const types = [...new Set(products.map((product) => product.type).filter(Boolean))].sort();

    const sizes = [...new Set(products.flatMap((product) => product.variants.flatMap(getVariantSizes)))].sort(bySize);

    return { categories, collections, types, sizes };
};
