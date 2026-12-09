import { getVariantSizes } from "./sizes";

const SORTERS = {
    new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
};

const getSearchText = (product) => {
    const categories = product.categories.map((category) => category.name).join(" ");

    return `${product.name} ${product.description} ${product.type} ${product.collection?.name || ""} ${categories}`.toLowerCase();
};

const applyFilters = (products, filters, { isLocalSearch, presaleIds }) => {
    const { category, collection, type, sizes, min, max, stock, presale, sort, q } = filters;
    const query = q.trim().toLowerCase();
    const minPrice = min ? Number(min) : -Infinity;
    const maxPrice = max ? Number(max) : Infinity;

    const matches = (product) => {
        const isPresale = presaleIds.has(product.id);

        if (category && !product.categories.some((item) => item.handle === category)) {
            return false;
        }

        if (collection && product.collection?.handle !== collection) {
            return false;
        }

        if (type && product.type !== type) {
            return false;
        }

        // Only sizes that can be ordered now; presale variants have no stock yet.
        if (sizes.length) {
            const hasSize = product.variants.some(
                (variant) =>
                    (variant.inStock || isPresale) && getVariantSizes(variant).some((size) => sizes.includes(size))
            );

            if (!hasSize) {
                return false;
            }
        }

        if (product.price < minPrice || product.price > maxPrice) {
            return false;
        }

        // A presale is orderable but not in stock yet.
        if (stock && (!product.inStock || isPresale)) {
            return false;
        }

        if (presale && !isPresale) {
            return false;
        }

        if (isLocalSearch && query && !getSearchText(product).includes(query)) {
            return false;
        }

        return true;
    };

    const filtered = products.filter(matches);

    if (SORTERS[sort]) {
        return [...filtered].sort(SORTERS[sort]);
    }

    // Search results keep their ranking; otherwise presales come first.
    if (query) {
        return filtered;
    }

    return [...filtered].sort((a, b) => Number(presaleIds.has(b.id)) - Number(presaleIds.has(a.id)));
};

export { applyFilters };
