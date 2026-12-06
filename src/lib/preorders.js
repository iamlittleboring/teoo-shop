import { useEffect, useMemo, useState } from "react";

import { sdk } from "./medusa";

// Presale data comes from the preorder module linked to variants. A variant is on
// presale when status is "enabled" and available_date is still in the future.
const usePreorders = (variantIds) => {
    const key = [...new Set(variantIds.filter(Boolean))].sort().join(",");
    const [state, setState] = useState({ key: "", map: {}, error: false });

    useEffect(() => {
        if (!key) return undefined;
        let disposed = false;
        const ids = key.split(",");
        const batches = [];
        for (let i = 0; i < ids.length; i += 100) {
            batches.push(
                sdk.client.fetch("/store/product-variants", {
                    query: { id: ids.slice(i, i + 100), fields: "id,*preorder_variant", limit: 100 },
                })
            );
        }
        Promise.all(batches)
            .then((responses) => {
                const now = Date.now();
                const map = {};
                responses
                    .flatMap((r) => r.variants || [])
                    .forEach((v) => {
                        const p = v.preorder_variant;
                        if (p?.status === "enabled" && new Date(p.available_date).getTime() > now) map[v.id] = p;
                    });
                if (!disposed) setState({ key, map, error: false });
            })
            .catch(() => {
                if (!disposed) setState({ key, map: {}, error: true });
            });
        return () => {
            disposed = true;
        };
    }, [key]);

    const ready = !key || state.key === key;
    return { preorders: ready ? state.map : {}, isLoading: !ready, error: ready && !!key && state.error };
};

// Earliest upcoming presale per product.
const useProductPreorders = (products) => {
    const ids = useMemo(() => products.flatMap((p) => p.variants.map((v) => v.id)), [products]);
    const { preorders, isLoading, error } = usePreorders(ids);
    const byProduct = useMemo(() => {
        const map = new Map();
        products.forEach((p) => {
            const list = p.variants.map((v) => preorders[v.id]).filter(Boolean);
            list.sort((a, b) => new Date(a.available_date) - new Date(b.available_date));
            if (list.length) map.set(p.id, list[0]);
        });
        return map;
    }, [products, preorders]);
    return { byProduct, isLoading, error };
};

// Presale phase for one product. The preorder (set per variant in Medusa Admin) gives the
// opening (starts_at) and the end (available_date: stock arrives and the presale closes).
// Before starts_at the presale is announced with a countdown but not orderable.
// Legacy: product metadata `presale_starts_at` still works when starts_at is empty.
const presaleOf = (product, preorder, now = Date.now()) => {
    if (!preorder) return null;
    const start = Date.parse(preorder.starts_at || product.metadata?.presale_starts_at);
    const end = Date.parse(preorder.available_date);
    const upcoming = Number.isFinite(start) && start > now;
    return {
        phase: upcoming ? "upcoming" : "open",
        target: upcoming ? start : end,
        startsAt: upcoming ? start : null,
        endsAt: end,
    };
};

export { presaleOf, usePreorders, useProductPreorders };
