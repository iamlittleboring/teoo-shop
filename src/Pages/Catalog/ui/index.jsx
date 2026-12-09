import { SlidersHorizontal } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { patchSearchParams } from "@shared/lib";
import { Container, Display, Muted, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import EmptyState from "@shared/ui/EmptyState";
import ErrorState from "@shared/ui/ErrorState";
import MaskLines from "@shared/ui/MaskLines";
import Notice from "@shared/ui/Notice";
import Page from "@shared/ui/Page";
import Select from "@shared/ui/Select";
import Seo from "@shared/ui/Seo";
import { ProductGrid } from "@widgets/ProductGrid";

import { DEFAULT_SORT, PRESALE_CHIP } from "../config";
import { applyFilters } from "../lib/apply-filters";
import { getCatalogFacets } from "../lib/catalog-facets";
import { readFilters } from "../lib/read-filters";
import { useCatalogProducts } from "../model/use-catalog-products";
import ActiveFilters from "./active-filters";
import CategoryChips from "./category-chips";
import FilterGroups from "./filter-groups";
import FiltersDrawer from "./filters-drawer";
import SearchForm from "./search-form";
import SortOptions from "./sort-options";
import Styled from "./styled";

const CatalogPage = () => {
    const { t } = useTranslation();
    const { slug, category: categorySlug } = useParams();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    const filters = readFilters(params, { slug, categorySlug });
    const {
        catalog,
        allProducts,
        baseProducts,
        preorders,
        presaleIds,
        isSearchFallback,
        isLocalSearch,
        isLoading,
    } = useCatalogProducts(filters.q);

    const products = applyFilters(baseProducts, filters, { isLocalSearch, presaleIds });
    const { categories, collections, types, sizes } = useMemo(() => getCatalogFacets(allProducts), [allProducts]);

    const updateParams = (patch) => {
        setParams(patchSearchParams(params, patch), { replace: true });
    };

    const handleOnSortChange = (event) => {
        const sort = event.target.value;
        updateParams({ sort: sort === DEFAULT_SORT ? "" : sort });
    };

    const handleOnSizeToggle = (size) => {
        let nextSizes = [...filters.sizes, size];

        if (filters.sizes.includes(size)) {
            nextSizes = filters.sizes.filter((item) => item !== size);
        }

        updateParams({ size: nextSizes });
    };

    // Categories have their own pages; a collection page is filtered in place.
    const handleOnCategorySelect = (handle) => {
        const isPresale = handle === PRESALE_CHIP;

        if (slug) {
            if (isPresale) {
                updateParams({ presale: "1", category: "" });
            } else {
                updateParams({ category: handle, presale: "" });
            }

            return;
        }

        const nextParams = patchSearchParams(params, { category: "", presale: isPresale ? "1" : "" });
        let nextPath = `/category/${encodeURIComponent(handle)}`;

        if (isPresale || !handle) {
            nextPath = "/shop";
        }

        navigate({ pathname: nextPath, search: String(nextParams) });
    };

    const getSingleToggle = (key) => ({
        isActive: (value) => filters[key] === value,
        toggle: (value) => updateParams({ [key]: filters[key] === value ? "" : value }),
    });

    const toNamed = (list) => list.map((value) => ({ value, name: value }));

    const filterGroups = [
        {
            label: t("catalog.collections"),
            values: slug ? [] : collections.map((collection) => ({ value: collection.handle, name: collection.name })),
            ...getSingleToggle("collection"),
        },
        {
            label: t("catalog.types"),
            values: toNamed(types),
            ...getSingleToggle("type"),
        },
        {
            label: t("catalog.sizes"),
            values: toNamed(sizes),
            isActive: (value) => filters.sizes.includes(value),
            toggle: handleOnSizeToggle,
        },
    ];

    // The collection or category this page is about, if any.
    const isLanding = Boolean(slug || categorySlug);
    const landing = slug
        ? collections.find((collection) => collection.handle === slug)
        : categories.find((category) => category.handle === categorySlug);
    const intro = landing?.description || landing?.metadata?.description;
    const activeCount = [filters.min, filters.max, filters.stock].filter(Boolean).length;

    let title = t("catalog.title");

    if (isLanding) {
        title = landing?.name || "";
    } else if (filters.q) {
        title = t("catalog.searchTitle");
    }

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
        const missingTitle = t(slug ? "catalog.collectionNotFound" : "catalog.categoryNotFound");

        return (
            <Page>
                <Seo title={missingTitle} noindex />
                <Container>
                    <EmptyState title={missingTitle} />
                </Container>
            </Page>
        );
    }

    const isEmpty = !isLoading && products.length === 0;

    return (
        <Page>
            {!isLoading && (
                <Seo
                    title={title || t("catalog.title")}
                    description={intro}
                    noindex={Boolean(filters.q) || pathname === "/search"}
                />
            )}
            <Styled.Head>
                <Display key={title}>
                    <MaskLines lines={[title || " "]} />
                </Display>
                {intro && <Muted>{intro}</Muted>}
                {!isLanding && <SearchForm query={filters.q} onSearch={(q) => updateParams({ q })} />}
                {isSearchFallback && <Notice>{t("catalog.searchFallback")}</Notice>}
            </Styled.Head>

            <Styled.Toolbar>
                <CategoryChips
                    categories={categories}
                    hasPresales={presaleIds.size > 0}
                    filters={filters}
                    onSelect={handleOnCategorySelect}
                />
                <Styled.SortSelect>
                    <Select value={filters.sort} onChange={handleOnSortChange} aria-label={t("catalog.sort")}>
                        <SortOptions />
                    </Select>
                </Styled.SortSelect>
                <Button $variant="outline" $size="s" onClick={() => setIsFiltersOpen(true)}>
                    <SlidersHorizontal size={16} /> {t("catalog.filters")}
                    {activeCount > 0 && ` (${activeCount})`}
                </Button>
            </Styled.Toolbar>

            <Container>
                <Stack $gap={28}>
                    <FilterGroups groups={filterGroups} />
                    <ActiveFilters
                        filters={filters}
                        count={products.length}
                        isLoading={isLoading}
                        onUpdate={updateParams}
                    />
                    {isEmpty ? (
                        <EmptyState
                            title={t("catalog.empty")}
                            text={t("catalog.emptyText")}
                            action={
                                <Button
                                    $variant="outline"
                                    onClick={() => setParams(new URLSearchParams(), { replace: true })}
                                >
                                    {t("catalog.reset")}
                                </Button>
                            }
                        />
                    ) : (
                        <ProductGrid
                            products={products}
                            preorders={preorders}
                            isLoading={isLoading}
                            listName={title || t("catalog.title")}
                        />
                    )}
                </Stack>
            </Container>

            <FiltersDrawer
                open={isFiltersOpen}
                onClose={() => setIsFiltersOpen(false)}
                filters={filters}
                onUpdate={updateParams}
                onSortChange={handleOnSortChange}
            />
        </Page>
    );
};

export default CatalogPage;
