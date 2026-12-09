import { useMemo } from "react";

import { isLivePreorder } from "./presale";

const byAvailableDate = (a, b) => new Date(a.available_date) - new Date(b.available_date);

// Earliest upcoming presale per product; the data comes with the products themselves.
const useProductPreorders = (products) => {
    return useMemo(() => {
        const map = new Map();

        products.forEach((product) => {
            const preorders = product.variants
                .map((variant) => variant.preorder)
                .filter(isLivePreorder)
                .sort(byAvailableDate);

            if (preorders.length) {
                map.set(product.id, preorders[0]);
            }
        });

        return map;
    }, [products]);
};

export { useProductPreorders };
