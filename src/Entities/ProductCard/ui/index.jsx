import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Button from "@shared/ui/Button";
import PreorderNotice from "@shared/ui/PreorderNotice";
import fallbackImage from "@shared/assets/images/small-logo.png";
import cartIcon from "@shared/assets/images/cart.svg";

import { CartButton } from "@features/CartButton";

import Styled from "./styled";

const ProductCard = ({ product, variant = "classic", purchaseLink = false, preorder }) => {
    const { t } = useTranslation();
    const {
        categories = [],
        collection,
        description,
        id,
        image,
        inStock = true,
        name,
        originalPrice,
        price,
        variantId,
    } = product;
    const primaryCategory = categories[0] || null;
    const collectionSlug = collection?.slug;
    const collectionName = collection?.name;

    return (
        <Styled.Box $variant={variant}>
            <Styled.ImageWrap>
                <Styled.ImageLink to={`/product/${id}`}>
                    {image ? <Styled.Image src={image} alt={name} loading="lazy" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage; event.currentTarget.style.objectFit = "contain"; event.currentTarget.style.padding = "30%"; }} /> : <Styled.Placeholder><img src={fallbackImage} alt={name} /></Styled.Placeholder>}
                </Styled.ImageLink>
                {collectionName && collectionSlug && <Styled.BadgeLink to={`/collection/${collectionSlug}`} $variant={variant}>
                    {collectionName}
                </Styled.BadgeLink>}
                <PreorderNotice preorder={preorder} compact />
            </Styled.ImageWrap>

            <Styled.Data>
                <Styled.Top>
                    {primaryCategory?.handle ? (
                        <Styled.TagLink
                            to={`/search?category=${encodeURIComponent(primaryCategory.handle)}`}
                            $variant={variant}
                        >
                            {primaryCategory.name}
                        </Styled.TagLink>
                    ) : null}
                </Styled.Top>

                <Link to={`/product/${id}`}>
                    <Styled.Name>{name}</Styled.Name>
                </Link>

                <Styled.Desc>{description}</Styled.Desc>

                <Styled.Buy>
                    <Styled.Prices>
                        <Styled.PriceLabel>{t("common.productLabels.price")}</Styled.PriceLabel>
                        <Styled.PriceRow>
                            <Styled.Price>
                                {price} <Styled.Currency>{t("common.currency")}</Styled.Currency>
                            </Styled.Price>
                            {originalPrice ? (
                                <Styled.OriginalPrice>
                                    {originalPrice} {t("common.currency")}
                                </Styled.OriginalPrice>
                            ) : null}
                        </Styled.PriceRow>
                    </Styled.Prices>
                    <Styled.Actions>
                        {!inStock && !purchaseLink && (
                            <Styled.OutOfStock>
                                {t("common.productStatus.outOfStock")}
                            </Styled.OutOfStock>
                        )}
                        {purchaseLink ? <Button as={Link} to={`/product/${id}`} icon={cartIcon} variant={variant} ariaLabel={t("commerce.preorder")} /> : <CartButton
                            variantId={variantId}
                            styleVariant={variant}
                            disabled={!inStock}
                        />}
                    </Styled.Actions>
                </Styled.Buy>
            </Styled.Data>
        </Styled.Box>
    );
};

export default ProductCard;
