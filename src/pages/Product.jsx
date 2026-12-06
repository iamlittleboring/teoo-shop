import { Check, Minus, Plus } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import { ProductGrid } from "../components/ProductCard";
import { useCart } from "../lib/cart";
import { trackItems } from "../lib/analytics";
import { formatDate } from "../lib/format";
import { presaleOf, usePreorders, useProductPreorders } from "../lib/preorders";
import { getCatalog, getProduct, isColorOption, matchesOption, pickVariant } from "../lib/products";
import { useAsync } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { EmptyState, ErrorState, Notice, PreorderNotice, Price, Skeleton } from "../ui/feedback";
import { Container, Heading, Section, Small, Stack } from "../ui/layout";
import { EASE, Page, Reveal } from "../ui/motion";
import { Seo } from "../lib/seo";

const Layout = styled(Container)`
    display: grid;
    gap: 32px;
    padding-top: 24px;
    @media (min-width: 1024px) {
        grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
        gap: 64px;
        align-items: start;
    }
`;

const Gallery = styled.div`
    display: grid;
    gap: 8px;
    @media (max-width: 1023px) {
        grid-auto-flow: column;
        grid-auto-columns: 86%;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
        margin: 0 calc(-1 * ${({ theme }) => theme.layout.gutter});
        padding: 0 ${({ theme }) => theme.layout.gutter};
        > * {
            scroll-snap-align: center;
        }
    }
    @media (min-width: 1024px) {
        grid-template-columns: 1fr 1fr;
        > :first-child {
            grid-column: span 2;
        }
    }
`;

const Shot = styled(motion.div)`
    aspect-ratio: 4 / 5;
    overflow: hidden;
    background: ${({ theme }) => theme.color.photo};
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

const Panel = styled.div`
    display: grid;
    gap: 28px;
    @media (min-width: 1024px) {
        position: sticky;
        top: calc(${({ theme }) => theme.layout.header} + 24px);
    }
    h1 {
        font-size: clamp(2rem, 3.4vw, 2.75rem);
        line-height: 1.02;
        letter-spacing: -0.04em;
        font-weight: 600;
    }
`;

const Crumbs = styled.nav`
    font-size: 0.8125rem;
    color: ${({ theme }) => theme.color.muted};
    a:hover {
        color: ${({ theme }) => theme.color.text};
    }
`;

const OptionGroup = styled.fieldset`
    border: 0;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 10px;
    legend {
        font-size: 0.875rem;
        font-weight: 520;
        margin-bottom: 10px;
        span {
            color: ${({ theme }) => theme.color.muted};
            font-weight: 400;
        }
    }
`;

const Values = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
`;

const Value = styled.button`
    min-width: 52px;
    height: 44px;
    padding: 0 16px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.color.text : theme.color.line)};
    background: ${({ theme, $active }) => ($active ? theme.color.inverse : "transparent")};
    color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.text)};
    font-size: 0.875rem;
    font-weight: 520;
    text-decoration: ${({ $muted }) => ($muted ? "line-through" : "none")};
    opacity: ${({ $muted }) => ($muted ? 0.5 : 1)};
    transition: background-color 0.25s, color 0.25s, border-color 0.25s;
    &:hover {
        border-color: ${({ theme }) => theme.color.text};
    }
`;

const Qty = styled.div`
    display: inline-flex;
    align-items: center;
    height: 52px;
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    button {
        width: 44px;
        height: 100%;
        border: 0;
        background: transparent;
        display: grid;
        place-items: center;
    }
    span {
        min-width: 28px;
        text-align: center;
        font-variant-numeric: tabular-nums;
    }
`;

const Buy = styled.div`
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 10px;
`;

const Details = styled.div`
    border-top: 1px solid ${({ theme }) => theme.color.line};
    details {
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
    summary {
        display: flex;
        justify-content: space-between;
        padding: 18px 0;
        cursor: pointer;
        font-weight: 520;
        list-style: none;
        &::-webkit-details-marker {
            display: none;
        }
        &::after {
            content: "+";
            transition: transform 0.3s;
        }
    }
    details[open] summary::after {
        transform: rotate(45deg);
    }
    p {
        padding-bottom: 20px;
        color: ${({ theme }) => theme.color.muted};
        white-space: pre-line;
    }
    div[data-table] {
        overflow-x: auto;
        padding-bottom: 20px;
    }
    table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
        font-variant-numeric: tabular-nums;
    }
    th,
    td {
        padding: 8px 12px 8px 0;
        text-align: left;
        white-space: nowrap;
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
    th {
        font-weight: 560;
    }
    td {
        color: ${({ theme }) => theme.color.muted};
    }
`;

const SCHEMA = "https://schema.org/";
const productJsonLd = (product, hasPreorder, currency) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description || product.subtitle || undefined,
    sku: product.handle || product.id,
    brand: { "@type": "Brand", name: "teoo" },
    offers: {
        "@type": "Offer",
        price: product.price,
        priceCurrency: currency.toUpperCase(),
        availability: SCHEMA + (product.inStock ? "InStock" : hasPreorder ? "PreOrder" : "OutOfStock"),
    },
});

const ProductSkeleton = () => (
    <Layout>
        <Skeleton $ratio="4 / 5" $h="auto" />
        <Stack $gap={20}>
            <Skeleton $w="70%" $h="44px" />
            <Skeleton $w="30%" $h="20px" />
            <Skeleton $h="44px" />
            <Skeleton $h="52px" />
        </Stack>
    </Layout>
);

const ProductPage = () => {
    const { t, i18n } = useTranslation();
    const { handle } = useParams();
    const navigate = useNavigate();
    const { data: product, isLoading, error, retry } = useAsync(() => getProduct(handle), [handle]);
    const { addItem, open: openCart, isUpdating, currency } = useCart();
    const [selected, setSelected] = useState({});
    const [quantity, setQuantity] = useState(1);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        if (product) trackItems("view_item", [product], { currency });
    }, [product, currency]);

    // Old links use the product id; move them to the readable handle URL.
    useEffect(() => {
        if (product?.handle && product.handle !== handle) navigate(`/product/${product.handle}`, { replace: true });
    }, [product, handle, navigate]);

    // A newly loaded product starts from its first in-stock variant (state adjusted during render, not in an effect).
    const [shownProduct, setShownProduct] = useState(null);
    if (product && product !== shownProduct) {
        setShownProduct(product);
        const first = product.variants.find((v) => v.inStock) || product.variants[0];
        setSelected(Object.fromEntries((first?.options || []).map((o) => [o.title, o.value])));
        setQuantity(1);
        setStatus(null);
    }

    const variantIds = useMemo(() => product?.variants.map((v) => v.id) || [], [product]);
    const preorderState = usePreorders(variantIds);
    const variant = product ? pickVariant(product.variants, selected) : null;
    const preorder = variant ? preorderState.preorders[variant.id] : null;
    const allChosen = product ? product.options.every((o) => selected[o.title]) : false;
    // Announced presales are visible before they open but cannot be ordered yet.
    // The backend rejects it too when the opening date is set on the preorder (starts_at), not for legacy metadata.
    const presale = product && preorder ? presaleOf(product, preorder) : null;
    const upcoming = presale?.phase === "upcoming";
    const canBuy = Boolean(variant) && allChosen && (variant.inStock || preorder) && !upcoming && !preorderState.isLoading && !preorderState.error;

    const related = useAsync(getCatalog, []);
    const relatedList = useMemo(() => {
        if (!product || !related.data) return [];
        const cats = new Set(product.categories.map((c) => c.handle));
        const others = related.data.filter((p) => p.id !== product.id);
        const same = others.filter((p) => p.categories.some((c) => cats.has(c.handle)) || (product.collection && p.collection?.handle === product.collection.handle));
        return [...same, ...others.filter((p) => !same.includes(p))].slice(0, 4);
    }, [product, related.data]);
    const relatedPreorders = useProductPreorders(relatedList);

    const add = async () => {
        if (!canBuy) return;
        setStatus(null);
        try {
            await addItem({
                variantId: variant.id,
                quantity,
                options: variant.options.length ? variant.options : product.options.map((o) => ({ title: o.title, value: selected[o.title] })),
            });
            setStatus("added");
            openCart();
        } catch {
            setStatus("error");
        }
    };

    if (isLoading) return <Page><ProductSkeleton /></Page>;
    if (error) {
        return (
            <Page>
                <Seo noindex />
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
                    <EmptyState title={t("product.notFound")} action={<Button as={Link} to="/shop" $variant="outline">{t("checkout.emptyCartCta")}</Button>} />
                </Container>
            </Page>
        );
    }

    const images = product.images.length ? product.images : [""];
    const optionAvailable = (title, value) =>
        product.variants.some(
            (v) =>
                matchesOption(v, title, value) &&
                (v.inStock || preorderState.preorders[v.id]) &&
                Object.entries(selected).every(([k, val]) => k === title || !val || matchesOption(v, k, val))
        );
    const cta = upcoming
        ? t("product.presaleOpens", { date: formatDate(presale.startsAt, i18n.language, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" }) })
        : preorder
          ? t("product.preorder")
          : t("product.addToCart");

    return (
        <Page>
            <Seo title={product.name} description={product.subtitle || product.description} image={product.image || undefined} type="product" jsonLd={productJsonLd(product, Object.keys(preorderState.preorders).length > 0, currency)} />
            <Layout>
                <Gallery>
                    {images.map((src, i) => (
                        <Shot
                            key={src + i}
                            initial={{ opacity: 0, scale: 1.03 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.9, ease: EASE, delay: Math.min(i, 3) * 0.08 }}
                        >
                            {src && <img src={src} alt={i === 0 ? product.name : t("product.image", { n: i + 1 })} loading={i > 1 ? "lazy" : "eager"} />}
                        </Shot>
                    ))}
                </Gallery>

                <Panel>
                    <Reveal y={16}>
                        <Stack $gap={14}>
                            <Crumbs aria-label="Breadcrumb">
                                <Link to="/shop">{t("nav.shop")}</Link>
                                {product.categories[0] && (
                                    <>
                                        {" / "}
                                        <Link to={`/shop?category=${product.categories[0].handle}`}>{product.categories[0].name}</Link>
                                    </>
                                )}
                            </Crumbs>
                            <h1>{product.name}</h1>
                            <div style={{ fontSize: "1.25rem" }}>
                                <Price amount={variant?.price ?? product.price} original={variant ? variant.originalPrice : product.originalPrice} />
                            </div>
                            {product.subtitle && <Small>{product.subtitle}</Small>}
                        </Stack>
                    </Reveal>

                    {product.options
                        .filter((o) => o.values.length > 0)
                        .map((option) => (
                            <OptionGroup key={option.id}>
                                <legend>
                                    {option.title}
                                    {selected[option.title] && <span>: {selected[option.title]}</span>}
                                </legend>
                                <Values>
                                    {option.values.map((value) => {
                                        const active = selected[option.title] === value;
                                        return (
                                            <Value
                                                key={value}
                                                type="button"
                                                aria-pressed={active}
                                                $active={active}
                                                $muted={!optionAvailable(option.title, value)}
                                                title={isColorOption(option.title) ? value : undefined}
                                                onClick={() => setSelected((s) => ({ ...s, [option.title]: value }))}
                                            >
                                                {value}
                                            </Value>
                                        );
                                    })}
                                </Values>
                            </OptionGroup>
                        ))}

                    <PreorderNotice preorder={preorder} />
                    {preorderState.error && <Notice tone="error">{t("commerce.availabilityError")}</Notice>}

                    <Stack $gap={12}>
                        <Buy>
                            <Qty>
                                <button type="button" aria-label={t("cart.decrease")} onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                                    <Minus size={14} />
                                </button>
                                <span aria-label={t("product.quantity")}>{quantity}</span>
                                <button type="button" aria-label={t("cart.increase")} onClick={() => setQuantity((q) => Math.min(99, q + 1))}>
                                    <Plus size={14} />
                                </button>
                            </Qty>
                            <Button $block onClick={add} disabled={!canBuy || isUpdating}>
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={isUpdating ? "adding" : status === "added" ? "added" : "idle"}
                                        initial={{ y: 10, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -10, opacity: 0 }}
                                        transition={{ duration: 0.25 }}
                                        style={{ display: "inline-flex", gap: 8, alignItems: "center" }}
                                    >
                                        {isUpdating ? (
                                            t("product.adding")
                                        ) : !variant || (!variant.inStock && !preorder) ? (
                                            t("product.outOfStock")
                                        ) : !allChosen ? (
                                            t("product.choose", { option: product.options.find((o) => !selected[o.title])?.title || "" })
                                        ) : status === "added" ? (
                                            <>
                                                <Check size={16} weight="bold" /> {t("product.added")}
                                            </>
                                        ) : (
                                            cta
                                        )}
                                    </motion.span>
                                </AnimatePresence>
                            </Button>
                        </Buy>
                        {status === "error" && <Notice tone="error">{t("errors.updateCart")}</Notice>}
                    </Stack>

                    <Details>
                        {product.description && (
                            <details open>
                                <summary>{t("product.description")}</summary>
                                <p>{product.description}</p>
                            </details>
                        )}
                        {product.sizeChart.length > 1 && (
                            <details>
                                <summary>{t("product.sizeChart")}</summary>
                                <div data-table>
                                    <table>
                                        <thead>
                                            <tr>
                                                {product.sizeChart[0].map((cell, i) => (
                                                    <th key={i} scope="col">{cell}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {product.sizeChart.slice(1).map((row, r) => (
                                                <tr key={r}>
                                                    {row.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        )}
                        <details>
                            <summary>{t("product.delivery")}</summary>
                            <p>{t("product.deliveryText")}</p>
                        </details>
                        <details>
                            <summary>{t("product.returns")}</summary>
                            <p>
                                {t("product.returnsText")} <Link to="/returns" style={{ textDecoration: "underline" }}>{t("footer.returns")}</Link>
                            </p>
                        </details>
                    </Details>
                </Panel>
            </Layout>

            {relatedList.length > 0 && (
                <Section>
                    <Container>
                        <Reveal>
                            <Heading style={{ marginBottom: 32 }}>{t("product.related")}</Heading>
                        </Reveal>
                        <ProductGrid products={relatedList} preorders={relatedPreorders.byProduct} listName="related" />
                    </Container>
                </Section>
            )}
        </Page>
    );
};

export default ProductPage;
