import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import styled from "styled-components";

import { trackItems } from "../lib/analytics";
import { useCart } from "../lib/cart";
import { formatDate } from "../lib/format";
import { productPath } from "../lib/products";
import { Badge, Price, Skeleton } from "../ui/feedback";
import { Reveal } from "../ui/motion";

const Card = styled(Link)`
    display: grid;
    gap: 14px;
    color: inherit;
`;

const Media = styled.div`
    position: relative;
    aspect-ratio: ${({ $ratio }) => $ratio || "4 / 5"};
    overflow: hidden;
    background: ${({ theme }) => theme.color.photo};

    img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: opacity 0.7s ${({ theme }) => theme.ease}, transform 1.2s ${({ theme }) => theme.ease};
    }
    img + img {
        opacity: 0;
    }
    @media (hover: hover) {
        ${Card}:hover & img:first-child {
            transform: scale(1.04);
        }
        ${Card}:hover & img + img {
            opacity: 1;
            transform: scale(1.04);
        }
    }
`;

const Badges = styled.div`
    position: absolute;
    left: 12px;
    top: 12px;
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
`;

const Placeholder = styled.div`
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 2rem;
    font-weight: 600;
    letter-spacing: -0.04em;
    color: rgba(18, 18, 20, 0.16);
`;

const Info = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: baseline;
    font-size: 0.9375rem;
    h3 {
        font-size: inherit;
        font-weight: 520;
        letter-spacing: -0.01em;
    }
    small {
        display: block;
        margin-top: 2px;
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.8125rem;
    }
`;

const ProductCard = ({ product, preorder, ratio, index = 0 }) => {
    const { t, i18n } = useTranslation();
    const [first, second] = product.images;
    return (
        <Reveal delay={(index % 4) * 0.06}>
            <Card to={productPath(product)}>
                <Media $ratio={ratio}>
                    {first ? (
                        <>
                            <img src={first} alt={product.name} loading="lazy" />
                            {second && <img src={second} alt="" aria-hidden="true" loading="lazy" />}
                        </>
                    ) : (
                        <Placeholder aria-hidden="true">teoo</Placeholder>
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
};

const CardSkeleton = ({ ratio }) => (
    <div style={{ display: "grid", gap: 14 }}>
        <Skeleton $ratio={ratio || "4 / 5"} $h="auto" />
        <Skeleton $w="60%" $h="14px" />
    </div>
);

const Grid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px 12px;
    @media (min-width: 1024px) {
        grid-template-columns: repeat(${({ $cols = 4 }) => $cols}, minmax(0, 1fr));
        gap: 56px 20px;
    }
`;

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
