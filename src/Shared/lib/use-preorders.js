import { useEffect, useState } from "react";
import { sdk } from "./medusa";

// Read the official module's linked fields through Medusa's native Store API.
export const usePreorders = (variantIds) => {
    const key = [...new Set(variantIds.filter(Boolean))].sort().join(",");
    const [state, setState] = useState({ key: "", preorders: {}, error: null });
    useEffect(() => {
        let disposed = false;
        if (!key) return () => { disposed = true; };
        const ids = key.split(",");
        const batches = [];
        for (let offset = 0; offset < ids.length; offset += 100) {
            batches.push(sdk.client.fetch("/store/product-variants", {
                query: { id: ids.slice(offset, offset + 100), fields: "id,*preorder_variant", limit: 100 },
            }));
        }
        Promise.all(batches).then(responses => {
            const variants = responses.flatMap(response => response.variants || []);
            const preorders = variants.filter(variant => variant.preorder_variant?.status === "enabled" && new Date(variant.preorder_variant.available_date).getTime() > Date.now());
            if (!disposed) setState({ key, preorders: Object.fromEntries(preorders.map(variant => [variant.id, variant.preorder_variant])), error: null });
        }).catch(() => {
            if (!disposed) setState({ key, preorders: {}, error: true });
        });
        return () => { disposed = true; };
    }, [key]);
    return { preorders: key && state.key === key ? state.preorders : {}, isLoading: !!key && state.key !== key, error: !!key && state.key === key ? state.error : null };
};

// Earliest upcoming preorder per product: a product is "on presale" when any
// of its variants has an enabled preorder with a future dispatch date.
export const useProductPreorders = (products) => {
    const state = usePreorders(products.flatMap(product => product.variants.map(variant => variant.id)));
    const preorderByProduct = new Map(products.flatMap(product => {
        const dates = product.variants.map(variant => state.preorders[variant.id]).filter(Boolean);
        dates.sort((a, b) => new Date(a.available_date) - new Date(b.available_date));
        return dates.length ? [[product.id, dates[0]]] : [];
    }));
    return { preorderByProduct, isLoading: state.isLoading, error: state.error };
};
