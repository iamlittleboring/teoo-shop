import { resolveRegionId, sdk } from "@shared/lib";

import { DETAIL_FIELDS } from "./fields";
import { isSellable, mapProduct } from "./map-product";

// URLs carry the handle; ids ("prod_...") still resolve so old links keep working.
const getProduct = async (handleOrId) => {
    const regionId = await resolveRegionId();
    const filterKey = handleOrId.startsWith("prod_") ? "id" : "handle";

    const { products } = await sdk.store.product.list({
        [filterKey]: handleOrId,
        fields: DETAIL_FIELDS,
        region_id: regionId,
        limit: 1,
    });

    if (!products?.[0]) {
        return null;
    }

    const product = mapProduct(products[0]);

    return isSellable(product) ? product : null;
};

export { getProduct };
