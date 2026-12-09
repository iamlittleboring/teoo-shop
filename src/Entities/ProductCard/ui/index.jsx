import { memo } from "react";
import { useTranslation } from "react-i18next";

import { formatDate } from "@shared/lib";
import { Badge } from "@shared/styles";
import Price from "@shared/ui/Price";
import Reveal from "@shared/ui/Reveal";

import { productPath } from "../lib/product-path";
import Styled from "./styled";

// Touch screens never show the second photo, so they don't download it either.
const canHover = window.matchMedia("(hover: hover)").matches;

const SHORT_DATE = { day: "numeric", month: "short" };

const ProductCard = ({ product, preorder, ratio, index = 0 }) => {
    const { t, i18n } = useTranslation();
    const [firstImage, secondImage] = product.images;
    const primaryCategory = product.categories[0];

    return (
        <Reveal delay={(index % 4) * 0.06}>
            <Styled.Box to={productPath(product)}>
                <Styled.Media $ratio={ratio}>
                    {firstImage ? (
                        <>
                            <img src={firstImage} alt={product.name} loading="lazy" />
                            {secondImage && canHover && (
                                <img src={secondImage} alt="" aria-hidden="true" loading="lazy" />
                            )}
                        </>
                    ) : (
                        <Styled.Placeholder aria-hidden="true">16x16</Styled.Placeholder>
                    )}
                    <Styled.Badges>
                        {preorder && (
                            <Badge $tone="accent">
                                {t("commerce.presale")} {formatDate(preorder.available_date, i18n.language, SHORT_DATE)}
                            </Badge>
                        )}
                        {product.originalPrice && <Badge>{t("product.sale")}</Badge>}
                        {!product.inStock && !preorder && <Badge>{t("product.outOfStock")}</Badge>}
                    </Styled.Badges>
                </Styled.Media>
                <Styled.Info>
                    <div>
                        <h3>{product.name}</h3>
                        {primaryCategory && <small>{primaryCategory.name}</small>}
                    </div>
                    <Price amount={product.price} original={product.originalPrice} />
                </Styled.Info>
            </Styled.Box>
        </Reveal>
    );
};

export default memo(ProductCard);
