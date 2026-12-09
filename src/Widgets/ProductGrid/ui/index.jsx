import { useEffect } from "react";

import { ProductCard } from "@entities/ProductCard";
import { trackItems, useCart } from "@shared/lib";
import { Skeleton } from "@shared/styles";

import Styled from "./styled";

const CardSkeleton = ({ ratio }) => {
    return (
        <Styled.SkeletonCard>
            <Skeleton $ratio={ratio || "4 / 5"} $h="auto" />
            <Skeleton $w="60%" $h="14px" />
        </Styled.SkeletonCard>
    );
};

const ProductGrid = ({ products, preorders, isLoading, cols, skeletons = 8, listName }) => {
    const { currency } = useCart();
    const productIds = isLoading ? "" : products.map((product) => product.id).join();

    useEffect(() => {
        if (productIds) {
            trackItems("view_item_list", products, { currency, item_list_name: listName });
        }
        // Fire once per distinct list, not on every re-render of the same products.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [productIds, listName]);

    if (isLoading) {
        return (
            <Styled.Box $cols={cols}>
                {Array.from({ length: skeletons }, (_, index) => (
                    <CardSkeleton key={index} />
                ))}
            </Styled.Box>
        );
    }

    return (
        <Styled.Box $cols={cols}>
            {products.map((product, index) => (
                <ProductCard key={product.id} product={product} preorder={preorders?.get(product.id)} index={index} />
            ))}
        </Styled.Box>
    );
};

export default ProductGrid;
