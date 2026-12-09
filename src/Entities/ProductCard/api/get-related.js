import { resolveRegionId, sdk } from "@shared/lib";

import { LIST_FIELDS } from "./fields";
import { isSellable, mapProduct } from "./map-product";

// Neighbours from the product's categories and collection, topped up with anything else in the shop.
const getRelated = async (product, limit = 4) => {
    const regionId = await resolveRegionId();
    const found = new Map();
    const filters = [{}];

    if (product.collection) {
        filters.unshift({ collection_id: product.collection.id });
    }

    if (product.categories.length) {
        filters.unshift({ category_id: product.categories.map((category) => category.id) });
    }

    for (const filter of filters) {
        const response = await sdk.store.product.list({
            ...filter,
            fields: LIST_FIELDS,
            limit: limit * 2,
            region_id: regionId,
        });

        response.products
            .map(mapProduct)
            .filter((item) => isSellable(item) && item.id !== product.id)
            .forEach((item) => found.set(item.id, item));

        if (found.size >= limit) {
            break;
        }
    }

    return [...found.values()].slice(0, limit);
};

export { getRelated };
