import { resolveRegionId, sdk } from "@shared/lib";

import { LIST_FIELDS, PAGE_SIZE } from "./fields";
import { isSellable, mapProduct } from "./map-product";

// The whole catalog is loaded; filtering runs in the browser.
const getProducts = async () => {
    const regionId = await resolveRegionId();
    const products = [];
    let count = Infinity;

    while (products.length < count) {
        const response = await sdk.store.product.list({
            fields: LIST_FIELDS,
            limit: PAGE_SIZE,
            offset: products.length,
            region_id: regionId,
        });

        products.push(...response.products);
        count = response.count;
    }

    return products.map(mapProduct).filter(isSellable);
};

let catalogPromise;

// Catalog is shared between pages for the session.
const getCatalog = () => {
    if (!catalogPromise) {
        catalogPromise = getProducts();
        catalogPromise.catch(() => {
            catalogPromise = undefined;
        });
    }

    return catalogPromise;
};

export { getCatalog };
