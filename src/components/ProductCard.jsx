import { memo, useEffect } from "react";
import { useTranslation } from "react-i18next";

import { trackItems } from "../lib/analytics";
import { useCart } from "../lib/cart";
import { formatDate } from "../lib/format";
import { productPath } from "../lib/products";
import { Badge, Price, Skeleton } from "../ui/feedback";
import { Reveal } from "../ui/motion";

import { Card, Media, Badges, Placeholder, Info, Grid, SkeletonCard } from "./ProductCard.styled";

// Touch screens never show the second photo, so they don't download it either.
const canHover = window.matchMedia("(hover: hover)").matches;

const ProductCard = memo(function ProductCard({ product, preorder, ratio, index = 0 }) {
    const { t, i18n } = useTranslation();
    const [first, second] = product.images;
    return (
        <Reveal delay={(index % 4) * 0.06}>
            <Card to={productPath(product)}>
                <Media $ratio={ratio}>
                    {first ? (
                        <>
                            <img src={first} alt={product.name} loading="lazy" />
                            {second && canHover && <img src={second} alt="" aria-hidden="true" loading="lazy" />}
                        </>
                    ) : (
                        <Placeholder aria-hidden="true">16x16</Placeholder>
                    )}
                    <Badges>
                        {preorder && (
                            <Badge $tone="accent">
                                {t("commerce.presale")} {formatDate(preorder.available_date, i18n.language, { day: "numeric", month: "short" })}
                            </Badge>
                        )}
                        {product.originalPrice && <Badge>{t("product.sale")}</Badge>}
                        {!product.inStock && !preorder && <Badge>{t("product.outOfStock")}</Badge>}
                    </Badges>
                </Media>
                <Info>
                    <div>
                        <h3>{product.name}</h3>
                        {product.categories[0] && <small>{product.categories[0].name}</small>}
                    </div>
                    <Price amount={product.price} original={product.originalPrice} />
                </Info>
            </Card>
        </Reveal>
    );
});

const CardSkeleton = ({ ratio }) => (
    <SkeletonCard>
        <Skeleton $ratio={ratio || "4 / 5"} $h="auto" />
        <Skeleton $w="60%" $h="14px" />
    </SkeletonCard>
);

const ProductGrid = ({ products, preorders, isLoading, cols, skeletons = 8, listName }) => {
    const { currency } = useCart();
    const ids = isLoading ? "" : products.map((p) => p.id).join();
    useEffect(() => {
        if (ids) trackItems("view_item_list", products, { currency, item_list_name: listName });
        // Fire once per distinct list, not on every re-render of the same products.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ids, listName]);
    return (
        <Grid $cols={cols}>
            {isLoading
                ? Array.from({ length: skeletons }, (_, i) => <CardSkeleton key={i} />)
                : products.map((p, i) => <ProductCard key={p.id} product={p} preorder={preorders?.get(p.id)} index={i} />)}
        </Grid>
    );
};

export { ProductGrid };
