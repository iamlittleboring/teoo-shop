import { resolveRegionId, sdk } from "@shared/lib";

import { LIST_FIELDS, PAGE_SIZE } from "./fields";
import { isSellable, mapProduct } from "./map-product";

// Typo-tolerant Meilisearch route [custom]. Callers fall back to local filtering on failure.
const searchProducts = async (query) => {
    const regionId = await resolveRegionId();
    const { products } = await sdk.client.fetch("/store/meilisearch/products", {
        query: {
            query,
            fields: LIST_FIELDS.replace("*variants.preorder_variant,", ""),
            limit: PAGE_SIZE,
            region_id: regionId,
        },
    });

    return products.map(mapProduct).filter(isSellable);
};

export { searchProducts };
