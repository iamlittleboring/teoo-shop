import { useEffect, useState } from "react";

import { sdk } from "./medusa";
import { isLivePreorder } from "./presale";

const BATCH_SIZE = 100;

const fetchPreorderVariants = (ids) => {
    const batches = [];

    for (let index = 0; index < ids.length; index += BATCH_SIZE) {
        batches.push(
            sdk.client.fetch("/store/product-variants", {
                query: { id: ids.slice(index, index + BATCH_SIZE), fields: "id,*preorder_variant", limit: BATCH_SIZE },
            })
        );
    }

    return Promise.all(batches).then((responses) => responses.flatMap((response) => response.variants || []));
};

// Live presales of the given variants, keyed by variant id.
const usePreorders = (variantIds) => {
    const key = [...new Set(variantIds.filter(Boolean))].sort().join(",");
    const [state, setState] = useState({ key: "", map: {}, error: false });

    useEffect(() => {
        if (!key) {
            return undefined;
        }

        let isMounted = true;

        fetchPreorderVariants(key.split(","))
            .then((variants) => {
                const map = {};

                variants.forEach((variant) => {
                    if (isLivePreorder(variant.preorder_variant)) {
                        map[variant.id] = variant.preorder_variant;
                    }
                });

                if (isMounted) {
                    setState({ key, map, error: false });
                }
            })
            .catch(() => {
                if (isMounted) {
                    setState({ key, map: {}, error: true });
                }
            });

        return () => {
            isMounted = false;
        };
    }, [key]);

    const isReady = !key || state.key === key;

    return {
        preorders: isReady ? state.map : {},
        isLoading: !isReady,
        error: isReady && Boolean(key) && state.error,
    };
};

export { usePreorders };
