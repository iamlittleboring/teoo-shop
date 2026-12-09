import { useMemo } from "react";

import { getCatalog, searchProducts } from "@entities/ProductCard";
import { useAsync, useProductPreorders } from "@shared/lib";

// Meilisearch first; on any failure fall back to filtering the full catalog locally.
const runSearch = async (query) => {
    if (!query) {
        return null;
    }

    try {
        const list = await searchProducts(query);
        return { list, isLocal: false };
    } catch {
        return { list: null, isLocal: true };
    }
};

export const useCatalogProducts = (q) => {
    const query = q.trim();
    const catalog = useAsync(getCatalog, []);
    const search = useAsync(() => runSearch(query), [q]);

    const allProducts = useMemo(() => catalog.data || [], [catalog.data]);
    const preorders = useProductPreorders(allProducts);
    const presaleIds = useMemo(() => new Set(preorders.keys()), [preorders]);

    const isSearchFallback = Boolean(query) && Boolean(search.data?.isLocal);
    const baseProducts = query && search.data?.list ? search.data.list : allProducts;

    return {
        catalog,
        allProducts,
        baseProducts,
        preorders,
        presaleIds,
        isSearchFallback,
        isLocalSearch: !query || isSearchFallback,
        isLoading: catalog.isLoading || (Boolean(query) && search.isLoading),
    };
};
