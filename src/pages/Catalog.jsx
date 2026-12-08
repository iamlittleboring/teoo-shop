import { MagnifyingGlass, SlidersHorizontal, X } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { Drawer } from "../components/Drawer";
import { ProductGrid } from "../components/ProductCard";
import { useProductPreorders } from "../lib/preorders";
import { getCatalog, isSizeOption, searchProducts } from "../lib/products";
import { useAsync } from "../lib/useAsync";
import { Button } from "../ui/Button";
import { EmptyState, ErrorState, Notice } from "../ui/feedback";
import { Checkbox, Field, Input, Select } from "../ui/form";
import { Container, Display, Muted, Small, Stack } from "../ui/layout";
import { MaskLines, Page } from "../ui/motion";
import { Seo } from "../lib/seo";

import { Head, SearchForm, Toolbar, Chips, Chip, SortSelect, Active, FilterFoot, FilterBody, FilterLabel, PriceRange, Filters, FilterGroup } from "./Catalog.styled";

const SORTS = ["featured", "new", "priceAsc", "priceDesc", "name"];

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "XXXL", "3XL"];
const sizeRank = (size) => {
    const i = SIZE_ORDER.indexOf(size.toUpperCase());
    return i < 0 ? SIZE_ORDER.length : i;
};
const bySize = (a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b, undefined, { numeric: true });
const sizesOf = (variant) => variant.options.filter((o) => isSizeOption(o.title)).map((o) => o.value);

const applyFilters = (list, { category, collection, type, sizes, min, max, stock, presale, sort, q, local, presaleIds }) => {
    const query = q.trim().toLowerCase();
    const lo = min ? Number(min) : -Infinity;
    const hi = max ? Number(max) : Infinity;
    let out = list.filter(
        (p) =>
            (!category || p.categories.some((c) => c.handle === category)) &&
            (!collection || p.collection?.handle === collection) &&
            (!type || p.type === type) &&
            // Only sizes that can be ordered now; presale variants have no stock yet.
            (!sizes.length || p.variants.some((v) => (v.inStock || presaleIds.has(p.id)) && sizesOf(v).some((s) => sizes.includes(s)))) &&
            p.price >= lo &&
            p.price <= hi &&
            // A presale is orderable but not in stock yet.
            (!stock || (p.inStock && !presaleIds.has(p.id))) &&
            (!presale || presaleIds.has(p.id)) &&
            (!local || !query || `${p.name} ${p.description} ${p.type} ${p.collection?.name || ""} ${p.categories.map((c) => c.name).join(" ")}`.toLowerCase().includes(query))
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
    const { slug, category: categorySlug } = useParams();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const [filtersOpen, setFiltersOpen] = useState(false);

    const q = params.get("q") || "";
    const filters = {
        q,
        category: categorySlug || params.get("category") || "",
        collection: slug || params.get("collection") || "",
        type: params.get("type") || "",
        sizes: params.getAll("size"),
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
    const byProduct = useProductPreorders(all);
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

    const types = useMemo(() => [...new Set(all.map((p) => p.type).filter(Boolean))].sort(), [all]);
    const sizes = useMemo(() => [...new Set(all.flatMap((p) => p.variants.flatMap(sizesOf)))].sort(bySize), [all]);

    const update = (patch) => {
        const next = new URLSearchParams(params);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        setParams(next, { replace: true });
    };

    // Applied when the field is left or Enter is pressed, not on every digit; the key on the field refills it after a reset.
    const priceInput = (key) => ({
        defaultValue: filters[key],
        onBlur: (e) => e.target.value !== filters[key] && update({ [key]: e.target.value }),
        onKeyDown: (e) => e.key === "Enter" && e.currentTarget.blur(),
    });

    const toggleSize = (size) => {
        const next = new URLSearchParams(params);
        next.delete("size");
        const sizes = filters.sizes.includes(size) ? filters.sizes.filter((s) => s !== size) : [...filters.sizes, size];
        sizes.forEach((s) => next.append("size", s));
        setParams(next, { replace: true });
    };

    // The collection or category this page is about, if any.
    const isLanding = Boolean(slug || categorySlug);
    const landing = slug ? collections.find((c) => c.handle === slug) : categories.find((c) => c.handle === categorySlug);
    const intro = landing?.description || landing?.metadata?.description;
    const title = isLanding ? landing?.name || "" : q ? t("catalog.searchTitle") : t("catalog.title");
    const isLoading = catalog.isLoading || (Boolean(q.trim()) && search.isLoading);
    const activeCount = [filters.min, filters.max, filters.stock].filter(Boolean).length;

    const single = (key) => ({ isActive: (v) => filters[key] === v, toggle: (v) => update({ [key]: filters[key] === v ? "" : v }) });
    const named = (list) => list.map((value) => ({ value, name: value }));
    const filterGroups = [
        { label: t("catalog.collections"), values: slug ? [] : collections.map((c) => ({ value: c.handle, name: c.name })), ...single("collection") },
        { label: t("catalog.types"), values: named(types), ...single("type") },
        { label: t("catalog.sizes"), values: named(sizes), isActive: (v) => filters.sizes.includes(v), toggle: toggleSize },
    ];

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

    if (isLanding && !catalog.isLoading && !landing) {
        const missing = t(slug ? "catalog.collectionNotFound" : "catalog.categoryNotFound");
        return (
            <Page>
                <Seo title={missing} noindex />
                <Container>
                    <EmptyState title={missing} />
                </Container>
            </Page>
        );
    }

    return (
        <Page>
            {!isLoading && <Seo title={title || t("catalog.title")} description={intro} noindex={Boolean(q) || pathname === "/search"} />}
            <Head>
                <Display key={title}>
                    <MaskLines lines={[title || " "]} />
                </Display>
                {intro && <Muted>{intro}</Muted>}
                {!isLanding && (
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
                <Chips role="group" aria-label={t("catalog.categories")}>
                    {[
                        { handle: "", name: t("catalog.all") },
                        ...(presaleIds.size ? [{ handle: "@presale", name: t("commerce.presale") }] : []),
                        ...categories,
                    ].map((c) => {
                        const isPresale = c.handle === "@presale";
                        const active = isPresale ? filters.presale : !filters.presale && filters.category === c.handle;
                        // Categories have their own pages; a collection page is filtered in place.
                        const select = () => {
                            if (slug) return update(isPresale ? { presale: "1", category: "" } : { category: c.handle, presale: "" });
                            const next = new URLSearchParams(params);
                            next.delete("category");
                            if (isPresale) next.set("presale", "1");
                            else next.delete("presale");
                            return navigate({ pathname: isPresale || !c.handle ? "/shop" : `/category/${encodeURIComponent(c.handle)}`, search: String(next) });
                        };
                        return (
                            <Chip key={c.handle || "all"} type="button" aria-pressed={active} $active={active} onClick={select}>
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
                    <Filters>
                        {filterGroups
                            .filter((g) => g.values.length > 0)
                            .map((g) => (
                                <FilterGroup key={g.label} role="group" aria-label={g.label}>
                                    <Small>{g.label}</Small>
                                    <Chips>
                                        {g.values.map((v) => {
                                            const active = g.isActive(v.value);
                                            return (
                                                <Chip key={v.value} type="button" aria-pressed={active} $active={active} onClick={() => g.toggle(v.value)}>
                                                    {active && <span />}
                                                    {v.name}
                                                </Chip>
                                            );
                                        })}
                                    </Chips>
                                </FilterGroup>
                            ))}
                    </Filters>
                    <Active>
                        <Small role="status">{isLoading ? " " : t("catalog.count", { count: products.length })}</Small>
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
                    <FilterFoot>
                        <Button
                            $variant="outline"
                            onClick={() => update({ min: "", max: "", stock: "", collection: "", type: "", size: "", sort: "" })}
                        >
                            {t("catalog.reset")}
                        </Button>
                        <Button onClick={() => setFiltersOpen(false)}>{t("catalog.apply")}</Button>
                    </FilterFoot>
                }
            >
                <FilterBody $gap={28}>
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
                    <div>
                        <FilterLabel>{t("catalog.price")}</FilterLabel>
                        <PriceRange>
                            <Input
                                key={`min-${filters.min}`}
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder={t("catalog.priceFrom")}
                                aria-label={t("catalog.priceFrom")}
                                {...priceInput("min")}
                            />
                            <Input
                                key={`max-${filters.max}`}
                                type="number"
                                min="0"
                                inputMode="numeric"
                                placeholder={t("catalog.priceTo")}
                                aria-label={t("catalog.priceTo")}
                                {...priceInput("max")}
                            />
                        </PriceRange>
                    </div>
                    <Checkbox label={t("catalog.inStock")} checked={filters.stock} onChange={(e) => update({ stock: e.target.checked ? "1" : "" })} />
                </FilterBody>
            </Drawer>
        </Page>
    );
};

export default CatalogPage;
