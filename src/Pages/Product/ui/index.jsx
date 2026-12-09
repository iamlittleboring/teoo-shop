import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getProduct, pickVariant } from "@entities/ProductCard";
import { presaleOf, trackItems, useAsync, useCart, usePreorders } from "@shared/lib";
import { Container, Small, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import EmptyState from "@shared/ui/EmptyState";
import ErrorState from "@shared/ui/ErrorState";
import Notice from "@shared/ui/Notice";
import Page from "@shared/ui/Page";
import PreorderNotice from "@shared/ui/PreorderNotice";
import Price from "@shared/ui/Price";
import Reveal from "@shared/ui/Reveal";
import Seo from "@shared/ui/Seo";
import { ImageViewer } from "@widgets/ImageViewer";

import { getProductJsonLd } from "../lib/product-json-ld";
import { getInitialOptions, getLineOptions } from "../lib/variant-selection";
import AddButtonLabel from "./add-button-label";
import Breadcrumbs from "./breadcrumbs";
import OptionPicker from "./option-picker";
import ProductDetails from "./product-details";
import ProductSkeleton from "./product-skeleton";
import QuantityStepper from "./quantity-stepper";
import RelatedProducts from "./related-products";
import Styled from "./styled";

const ProductPage = () => {
    const { t } = useTranslation();
    const { handle } = useParams();
    const navigate = useNavigate();
    const { data: product, isLoading, error, retry } = useAsync(() => getProduct(handle), [handle]);
    const { addItem, open: openCart, isUpdating, currency } = useCart();
    const [selected, setSelected] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        if (product) {
            trackItems("view_item", [product], { currency });
        }
    }, [product, currency]);

    // Old links use the product id; move them to the readable handle URL.
    useEffect(() => {
        if (product?.handle && product.handle !== handle) {
            navigate(`/product/${product.handle}`, { replace: true });
        }
    }, [product, handle, navigate]);

    // A newly loaded product starts from its first in-stock variant (state adjusted during render, not in an effect).
    const [shownProduct, setShownProduct] = useState(null);

    if (product && product !== shownProduct) {
        setShownProduct(product);
        setSelected(getInitialOptions(product));
        setQuantity(1);
        setStatus(null);
    }

    const variantIds = useMemo(() => product?.variants.map((item) => item.id) || [], [product]);
    const preorderState = usePreorders(variantIds);
    const variant = product ? pickVariant(product.variants, selected) : null;
    const preorder = variant ? preorderState.preorders[variant.id] : null;
    const isAllChosen = product ? product.options.every((option) => selected[option.title]) : false;
    // The backend rejects an upcoming presale too (starts_at on the preorder).
    const presale = presaleOf(preorder);
    const isUpcoming = presale?.phase === "upcoming";
    const isBuyable =
        Boolean(variant) &&
        isAllChosen &&
        variant.inStock &&
        !isUpcoming &&
        !preorderState.isLoading &&
        !preorderState.error;

    const handleOnSelect = (title, value) => {
        setSelected((current) => ({ ...current, [title]: value }));
    };

    const handleOnAdd = async () => {
        if (!isBuyable) {
            return;
        }

        setStatus(null);

        try {
            await addItem({
                variantId: variant.id,
                quantity,
                options: getLineOptions(product, variant, selected),
            });
            setStatus("added");
            openCart();
        } catch {
            setStatus("error");
        }
    };

    if (isLoading) {
        return (
            <Page>
                <ProductSkeleton />
            </Page>
        );
    }

    if (error) {
        return (
            <Page>
                <Container>
                    <ErrorState message={t("errors.loadProduct")} onRetry={retry} />
                </Container>
            </Page>
        );
    }

    if (!product) {
        return (
            <Page>
                <Seo title={t("product.notFound")} noindex />
                <Container>
                    <EmptyState
                        title={t("product.notFound")}
                        action={
                            <Button as={Link} to="/shop" $variant="outline">
                                {t("checkout.emptyCartCta")}
                            </Button>
                        }
                    />
                </Container>
            </Page>
        );
    }

    const images = product.images.length ? product.images : [""];
    const isJsonLdReady = variant?.price > 0 && !preorderState.isLoading;

    return (
        <Page>
            <Seo
                title={product.name}
                description={product.subtitle || product.description}
                image={product.image || undefined}
                type="product"
                jsonLd={isJsonLdReady ? getProductJsonLd(product, variant, preorder, currency) : undefined}
            />
            <Styled.Layout>
                <ImageViewer key={product.id} images={images} name={product.name} />

                <Styled.Panel>
                    <Reveal y={16}>
                        <Stack $gap={14}>
                            <Breadcrumbs category={product.categories[0]} />
                            <h1>{product.name}</h1>
                            <Styled.PriceLine>
                                <Price
                                    amount={variant?.price ?? product.price}
                                    original={variant ? variant.originalPrice : product.originalPrice}
                                />
                            </Styled.PriceLine>
                            {product.subtitle && <Small>{product.subtitle}</Small>}
                        </Stack>
                    </Reveal>

                    <OptionPicker product={product} selected={selected} onSelect={handleOnSelect} />

                    <PreorderNotice preorder={preorder} />
                    {preorderState.error && <Notice tone="error">{t("commerce.availabilityError")}</Notice>}

                    <Stack $gap={12}>
                        <Styled.Buy>
                            <QuantityStepper quantity={quantity} onChange={setQuantity} />
                            <Button $block onClick={handleOnAdd} disabled={!isBuyable || isUpdating}>
                                <AddButtonLabel
                                    product={product}
                                    variant={variant}
                                    selected={selected}
                                    preorder={preorder}
                                    presale={presale}
                                    isAllChosen={isAllChosen}
                                    isUpdating={isUpdating}
                                    status={status}
                                />
                            </Button>
                        </Styled.Buy>
                        {status === "error" && <Notice tone="error">{t("errors.updateCart")}</Notice>}
                    </Stack>

                    <ProductDetails product={product} />
                </Styled.Panel>
            </Styled.Layout>

            <RelatedProducts key={product.id} product={product} />
        </Page>
    );
};

export default ProductPage;
