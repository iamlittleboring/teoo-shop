import { MagnifyingGlass, SlidersHorizontal, X } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";
import styled from "styled-components";

import { Drawer } from "../components/Drawer";
import { ProductGrid } from "../components/ProductCard";
import { useProductPreorders } from "../lib/preorders";
import { getCatalog, searchProducts } from "../lib/products";
import { useAsync } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { EmptyState, ErrorState, Notice } from "../ui/feedback";
import { Checkbox, Field, Grid2, Input, Select } from "../ui/form";
import { Container, Display, Small, Stack } from "../ui/layout";
import { MaskLines, Page } from "../ui/motion";
import { Seo } from "../lib/seo";

const Head = styled(Container)`
    display: grid;
    gap: 28px;
    padding-top: 40px;
    padding-bottom: 32px;
`;

const SearchForm = styled.form`
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: 720px;
    border-bottom: 1px solid ${({ theme }) => theme.color.lineStrong};
    input {
        flex: 1;
        min-width: 0;
        height: 56px;
        border: 0;
        background: transparent;
        font-size: 1.25rem;
        letter-spacing: -0.02em;
        &:focus {
            outline: none;
        }
        &::placeholder {
            color: ${({ theme }) => theme.color.muted};
        }
    }
    &:focus-within {
        border-color: ${({ theme }) => theme.color.text};
    }
`;

const Toolbar = styled(Container)`
    position: sticky;
    top: ${({ theme }) => theme.layout.header};
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 12px;
    padding-top: 12px;
    padding-bottom: 12px;
    margin-bottom: 32px;
    background: ${({ theme }) => theme.color.bg};
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
`;

const Chips = styled.div`
    flex: 1;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar {
        display: none;
    }
`;

const Chip = styled.button`
    position: relative;
    flex: none;
    height: 36px;
    padding: 0 14px;
    border: 1px solid ${({ theme }) => theme.color.line};
    border-radius: 999px;
    background: transparent;
    font-size: 0.875rem;
    color: ${({ theme, $active }) => ($active ? theme.color.inverseText : theme.color.text)};
    isolation: isolate;
    transition: color 0.3s;
    span {
        position: absolute;
        inset: -1px;
        z-index: -1;
        border-radius: 999px;
        background: ${({ theme }) => theme.color.inverse};
    }
`;

const SortSelect = styled.div`
    display: none;
    width: 220px;
    select {
        min-height: 40px;
    }
    @media (min-width: 768px) {
        display: block;
    }
`;

const Active = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    button {
        display: inline-flex;
        gap: 6px;
        align-items: center;
        height: 30px;
        padding: 0 10px;
        border: 1px solid ${({ theme }) => theme.color.line};
        background: ${({ theme }) => theme.color.elevated};
        font-size: 0.8125rem;
    }
`;

const SORTS = ["featured", "new", "priceAsc", "priceDesc", "name"];

const applyFilters = (list, { category, collection, min, max, stock, presale, sort, q, local, presaleIds }) => {
    const query = q.trim().toLowerCase();
    const lo = min ? Number(min) : -Infinity;
    const hi = max ? Number(max) : Infinity;
    let out = list.filter(
        (p) =>
            (!category || p.categories.some((c) => c.handle === category)) &&
            (!collection || p.collection?.handle === collection) &&
            p.price >= lo &&
            p.price <= hi &&
            (!stock || p.inStock) &&
            (!presale || presaleIds.has(p.id)) &&
            (!local || !query || `${p.name} ${p.description} ${p.categories.map((c) => c.name).join(" ")}`.toLowerCase().includes(query))
    );
    const by = {
        new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        priceAsc: (a, b) => a.price - b.price,
        priceDesc: (a, b) => b.price - a.price,
        name: (a, b) => a.name.localeCompare(b.name),
    };
    if (by[sort]) out = [...out].sort(by[sort]);
    else if (!query) out = [...out].sort((a, b) => Number(presaleIds.has(b.id)) - Number(presaleIds.has(a.id)));
    return out;
};

const CatalogPage = () => {
    const { t } = useTranslation();
    const { slug } = useParams();
    const [params, setParams] = useSearchParams();
    const [filtersOpen, setFiltersOpen] = useState(false);

    const q = params.get("q") || "";
    const filters = {
        q,
        category: params.get("category") || "",
        collection: slug || params.get("collection") || "",
        min: params.get("min") || "",
        max: params.get("max") || "",
        stock: params.get("stock") === "1",
        presale: params.get("presale") === "1",
        sort: SORTS.includes(params.get("sort")) ? params.get("sort") : "featured",
    };

    // The search box follows the URL query when it changes (e.g. back/forward).
    const [draftQuery, setDraftQuery] = useState(q);
    const [lastQ, setLastQ] = useState(q);
    if (lastQ !== q) {
        setLastQ(q);
        setDraftQuery(q);
    }

    const catalog = useAsync(getCatalog, []);
    // Meilisearch first; on any failure fall back to filtering the full catalog locally.
    const search = useAsync(
        () => (q.trim() ? searchProducts(q.trim()).then((list) => ({ list, local: false })).catch(() => ({ list: null, local: true })) : null),
        [q]
    );

    const all = useMemo(() => catalog.data || [], [catalog.data]);
    const { byProduct } = useProductPreorders(all);
    const presaleIds = useMemo(() => new Set(byProduct.keys()), [byProduct]);

    const usingLocal = Boolean(q.trim()) && search.data?.local;
    const base = q.trim() && search.data?.list ? search.data.list : all;
    const products = applyFilters(base, { ...filters, local: !q.trim() || usingLocal, presaleIds });

    const categories = useMemo(() => {
        const map = new Map();
        all.forEach((p) => p.categories.forEach((c) => map.set(c.handle, c)));
        return [...map.values()];
    }, [all]);
    const collections = useMemo(() => {
        const map = new Map();
        all.forEach((p) => p.collection && map.set(p.collection.handle, p.collection));
        return [...map.values()];
    }, [all]);

    const update = (patch) => {
        const next = new URLSearchParams(params);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        setParams(next, { replace: true });
    };

    const collectionName = collections.find((c) => c.handle === filters.collection)?.name;
    const title = slug ? collectionName || "" : q ? t("catalog.searchTitle") : t("catalog.title");
    const isLoading = catalog.isLoading || (Boolean(q.trim()) && search.isLoading);
    const activeCount = [filters.min, filters.max, filters.stock, !slug && filters.collection].filter(Boolean).length;

    if (catalog.error) {
        return (
            <Page>
                <Seo title={t("catalog.title")} />
                <Container>
                    <ErrorState message={t("errors.loadProducts")} onRetry={catalog.retry} />
                </Container>
            </Page>
        );
    }

    if (slug && !catalog.isLoading && !collectionName) {
        return (
            <Page>
                <Seo title={t("catalog.collectionNotFound")} noindex />
                <Container>
                    <EmptyState title={t("catalog.collectionNotFound")} />
                </Container>
            </Page>
        );
    }

    return (
        <Page>
            {!isLoading && <Seo title={title || t("catalog.title")} noindex={Boolean(q)} />}
            <Head>
                <Display key={title}>
                    <MaskLines lines={[title || " "]} />
                </Display>
                {!slug && (
                    <SearchForm
                        role="search"
                        onSubmit={(e) => {
                            e.preventDefault();
                            update({ q: draftQuery.trim() });
                        }}
                    >
                        <MagnifyingGlass size={22} />
                        <input
                            value={draftQuery}
                            onChange={(e) => setDraftQuery(e.target.value)}
                            placeholder={t("catalog.searchPlaceholder")}
                            aria-label={t("nav.search")}
                            type="search"
                        />
                    </SearchForm>
                )}
                {usingLocal && <Notice>{t("catalog.searchFallback")}</Notice>}
            </Head>

            <Toolbar>
                <Chips role="tablist" aria-label={t("catalog.categories")}>
                    {[
                        { handle: "", name: t("catalog.all") },
                        ...(presaleIds.size ? [{ handle: "@presale", name: t("commerce.presale") }] : []),
                        ...categories,
                    ].map((c) => {
                        const isPresale = c.handle === "@presale";
                        const active = isPresale ? filters.presale : !filters.presale && filters.category === c.handle;
                        const select = () => update(isPresale ? { presale: "1", category: "" } : { category: c.handle, presale: "" });
                        return (
                            <Chip key={c.handle || "all"} role="tab" aria-selected={active} $active={active} onClick={select}>
                                {active && <motion.span layoutId="chip" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                                {c.name}
                            </Chip>
                        );
                    })}
                </Chips>
                <SortSelect>
                    <Select value={filters.sort} onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })} aria-label={t("catalog.sort")}>
                        {SORTS.map((s) => (
                            <option key={s} value={s}>
                                {t(`catalog.sorts.${s}`)}
                            </option>
                        ))}
                    </Select>
                </SortSelect>
                <Button $variant="outline" $size="s" onClick={() => setFiltersOpen(true)}>
                    <SlidersHorizontal size={16} /> {t("catalog.filters")}
                    {activeCount > 0 && ` (${activeCount})`}
                </Button>
            </Toolbar>

            <Container>
                <Stack $gap={28}>
                    <Active>
                        <Small>{isLoading ? " " : t("catalog.count", { count: products.length })}</Small>
                        {filters.stock && (
                            <button type="button" onClick={() => update({ stock: "" })}>
                                {t("catalog.inStock")} <X size={12} />
                            </button>
                        )}
                        {(filters.min || filters.max) && (
                            <button type="button" onClick={() => update({ min: "", max: "" })}>
                                {filters.min || 0} - {filters.max || "∞"} <X size={12} />
                            </button>
                        )}
                        {!slug && filters.collection && (
                            <button type="button" onClick={() => update({ collection: "" })}>
                                {collectionName || filters.collection} <X size={12} />
                            </button>
                        )}
                    </Active>
                    {!isLoading && products.length === 0 ? (
                        <EmptyState
                            title={t("catalog.empty")}
                            text={t("catalog.emptyText")}
                            action={
                                <Button $variant="outline" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                                    {t("catalog.reset")}
                                </Button>
                            }
                        />
                    ) : (
                        <ProductGrid products={products} preorders={byProduct} isLoading={isLoading} listName={title || t("catalog.title")} />
                    )}
                </Stack>
            </Container>

            <Drawer
                open={filtersOpen}
                onClose={() => setFiltersOpen(false)}
                title={t("catalog.filters")}
                footer={
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: 24 }}>
                        <Button
                            $variant="outline"
                            onClick={() => update({ min: "", max: "", stock: "", collection: slug ? "" : "", sort: "" })}
                        >
                            {t("catalog.reset")}
                        </Button>
                        <Button onClick={() => setFiltersOpen(false)}>{t("catalog.apply")}</Button>
                    </div>
                }
            >
                <Stack $gap={28} style={{ padding: 24 }}>
                    <Field label={t("catalog.sort")}>
                        {(p) => (
                            <Select {...p} value={filters.sort} onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })}>
                                {SORTS.map((s) => (
                                    <option key={s} value={s}>
                                        {t(`catalog.sorts.${s}`)}
                                    </option>
                                ))}
                            </Select>
                        )}
                    </Field>
                    {!slug && collections.length > 0 && (
                        <Field label={t("catalog.collections")}>
                            {(p) => (
                                <Select {...p} value={filters.collection} onChange={(e) => update({ collection: e.target.value })}>
                                    <option value="">{t("catalog.all")}</option>
                                    {collections.map((c) => (
                                        <option key={c.handle} value={c.handle}>
                                            {c.name}
                                        </option>
                                    ))}
                                </Select>
                            )}
                        </Field>
                    )}
                    <div>
                        <p style={{ fontSize: "0.875rem", fontWeight: 520, marginBottom: 8 }}>{t("catalog.price")}</p>
                        <Grid2 style={{ gridTemplateColumns: "1fr 1fr" }}>
                            <Input
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder={t("catalog.priceFrom")}
                                aria-label={t("catalog.priceFrom")}
                                value={filters.min}
                                onChange={(e) => update({ min: e.target.value })}
                            />
                            <Input
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder={t("catalog.priceTo")}
                                aria-label={t("catalog.priceTo")}
                                value={filters.max}
                                onChange={(e) => update({ max: e.target.value })}
                            />
                        </Grid2>
                    </div>
                    <Checkbox label={t("catalog.inStock")} checked={filters.stock} onChange={(e) => update({ stock: e.target.checked ? "1" : "" })} />
                </Stack>
            </Drawer>
        </Page>
    );
};

export default CatalogPage;
