import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { ProductCard, searchProducts } from "@entities/ProductCard";
import {
    BreadCrumbs,
    buildSearchBreadcrumbItems,
} from "@features/BreadCrumbs";
import {
    buildCategoryFilterMap,
    buildNextCategoriesValue,
    buildNextSearchParams,
    parseSearchQueryState,
    SearchFilters,
} from "@features/SearchFilters";
import { paginate, useProductsList } from "@shared/lib";
import { useProductPreorders } from "@shared/lib/use-preorders";
import { Container, Text } from "@shared/styles";
import LoadingState from "@shared/ui/LoadingState";
import Pagination from "@shared/ui/Pagination";
import SectionTitle from "@shared/ui/SectionTitle";
import Select from "@shared/ui/Select";

import { PRODUCTS_PER_PAGE } from "../config";
import { buildCategoryLabels, deriveAvailableCategories, filterAndSortProducts } from "../lib/filter-products";
import Styled from "./styled";

const FILTERS_ID = "search-filters";

const SearchPage = () => {
    const { t } = useTranslation();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data: products, isLoading, error } = useProductsList();
    const { preorderByProduct, isLoading: preordersLoading } = useProductPreorders(products);
    const [filtersOpen, setFiltersOpen] = useState(false);

    const availableCategories = useMemo(() => deriveAvailableCategories(products), [products]);
    const availableCategoryHandles = useMemo(
        () => availableCategories.map((category) => category.handle),
        [availableCategories]
    );
    const queryState = useMemo(
        () => parseSearchQueryState(searchParams, availableCategoryHandles),
        [availableCategoryHandles, searchParams]
    );
    const { maxPrice, minPrice, query, rawQuery, selectedCategories, sort } = queryState;
    const categoryFilter = useMemo(
        () => buildCategoryFilterMap(selectedCategories, availableCategoryHandles),
        [availableCategoryHandles, selectedCategories]
    );
    const allCategories = useMemo(
        () => buildCategoryFilterMap(availableCategoryHandles, availableCategoryHandles),
        [availableCategoryHandles]
    );
    const categoryLabels = useMemo(() => buildCategoryLabels(availableCategories), [availableCategories]);

    // Meilisearch results for the current `q`, once they arrive — ranked
    // server-side (typo-tolerant), not the `.includes()` match below. While
    // they're loading, and if the request fails, `searchResults` stays null
    // and the page keeps showing the full catalog filtered client-side, so a
    // search-service hiccup never breaks the page.
    const [searchResults, setSearchResults] = useState(null);

    useEffect(() => {
        if (!rawQuery) {
            setSearchResults(null);
            return;
        }

        let isCurrent = true;

        searchProducts(rawQuery)
            .then((results) => {
                if (isCurrent) setSearchResults(results);
            })
            .catch(() => {
                if (isCurrent) setSearchResults(null);
            });

        return () => {
            isCurrent = false;
        };
    }, [rawQuery]);

    const isSearchActive = Boolean(rawQuery) && searchResults !== null;
    const sourceProducts = isSearchActive ? searchResults : products;
    // Search already matched `rawQuery` server-side, so the client-side
    // substring match would only be redundant (and looser).
    const effectiveQuery = isSearchActive ? "" : query;
    const presaleIds = useMemo(() => new Set(preorderByProduct.keys()), [preorderByProduct]);

    const baseOptions = {
        availableCategoryHandles,
        categoryFilter,
        maxPrice,
        minPrice,
        presaleIds,
        presalesFirst: !rawQuery,
        query: effectiveQuery,
        sort,
    };
    const filtered = filterAndSortProducts(sourceProducts, baseOptions);

    // Category counts ignore the category filter itself, so each number says
    // how many items you would see with that category ticked.
    const categoryCounts = filterAndSortProducts(sourceProducts, { ...baseOptions, categoryFilter: allCategories })
        .reduce((acc, product) => {
            new Set((product.categories || []).map((category) => category.handle)).forEach((handle) => {
                acc[handle] = (acc[handle] || 0) + 1;
            });
            return acc;
        }, {});

    const applyParamsPatch = (patch) => setSearchParams(buildNextSearchParams(searchParams, patch));

    const handleSortChange = (event) => {
        applyParamsPatch({ sort: event.target.value === "relevance" ? null : event.target.value });
    };
    const handleCategoryChange = (event) => {
        applyParamsPatch({
            category: buildNextCategoriesValue(
                selectedCategories,
                event.target.name,
                event.target.checked,
                availableCategoryHandles
            ),
        });
    };
    const handleResetFilters = () => applyParamsPatch({ category: null, min: null, max: null });
    const handleResetAll = () => setSearchParams(new URLSearchParams());

    const [page, setPage] = useState(1);

    // Any change to the URL-driven filters/sort/query invalidates whatever
    // page the user was on.
    useEffect(() => {
        setPage(1);
    }, [searchParams]);

    const { pageCount, currentPage, pageItems: paginated } = paginate(filtered, page, PRODUCTS_PER_PAGE);

    const activeFilterCount =
        (selectedCategories.length < availableCategoryHandles.length ? 1 : 0) + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0);
    const title = rawQuery ? t("searchPage.titleFor", { query: rawQuery }) : t("searchPage.catalog");
    const breadcrumbItems = buildSearchBreadcrumbItems(rawQuery ? t("searchPage.title") : t("searchPage.catalog"));

    if (isLoading || preordersLoading) {
        return <section><Container><LoadingState message={t("common.loadingSearch")} fullPage /></Container></section>;
    }

    if (error) {
        return <section><Container><Text role="alert">{t(error)}</Text></Container></section>;
    }

    return (
        <section><Container>
            <BreadCrumbs items={breadcrumbItems} />
            <SectionTitle>{title}</SectionTitle>

            <Styled.Layout>
                <Styled.Side>
                    <Styled.FiltersToggle
                        type="button"
                        aria-expanded={filtersOpen}
                        aria-controls={FILTERS_ID}
                        onClick={() => setFiltersOpen((value) => !value)}
                    >
                        {t("searchPage.filters")}
                        {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
                    </Styled.FiltersToggle>
                    <SearchFilters
                        id={FILTERS_ID}
                        expanded={filtersOpen}
                        categoryCounts={categoryCounts}
                        categoryFilter={categoryFilter}
                        categoryLabels={categoryLabels}
                        titleCategory={t("searchPage.category")}
                        titlePriceRange={t("searchPage.priceRange")}
                        minPlaceholder={t("searchPage.min")}
                        maxPlaceholder={t("searchPage.max")}
                        minPrice={minPrice}
                        maxPrice={maxPrice}
                        onCategoryChange={handleCategoryChange}
                        onMinPriceChange={(event) => applyParamsPatch({ min: event.target.value || null })}
                        onMaxPriceChange={(event) => applyParamsPatch({ max: event.target.value || null })}
                        onReset={handleResetFilters}
                        resetLabel={t("searchPage.reset")}
                        showReset={activeFilterCount > 0}
                    />
                    <Styled.Sort>
                        <label htmlFor="search-sort">{t("searchPage.sortAria")}</label>
                        <Select id="search-sort" value={sort} onChange={handleSortChange}>
                            <option value="relevance">{t(rawQuery ? "searchPage.sortRelevance" : "searchPage.sortDefault")}</option>
                            <option value="price-asc">{t("searchPage.sortPriceAsc")}</option>
                            <option value="price-desc">{t("searchPage.sortPriceDesc")}</option>
                            <option value="name">{t("searchPage.sortName")}</option>
                        </Select>
                    </Styled.Sort>
                </Styled.Side>

                <section>
                    <Styled.CountRow>
                        <Styled.Count aria-live="polite">{t("searchPage.resultCount", { count: filtered.length })}</Styled.Count>
                        {rawQuery && <Styled.TextButton type="button" onClick={() => applyParamsPatch({ q: null })}>
                            {t("searchPage.clearSearch")}
                        </Styled.TextButton>}
                    </Styled.CountRow>
                    {filtered.length === 0 ? (
                        <Styled.Empty>
                            <Text>{t("searchPage.empty")}</Text>
                            <Styled.TextButton type="button" onClick={handleResetAll}>{t("searchPage.resetAll")}</Styled.TextButton>
                        </Styled.Empty>
                    ) : (
                        <>
                            <Styled.Products>
                                {paginated.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        variant={product.cardVariant}
                                        preorder={preorderByProduct.get(product.id)}
                                        purchaseLink={preorderByProduct.has(product.id)}
                                    />
                                ))}
                            </Styled.Products>
                            <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
                        </>
                    )}
                </section>
            </Styled.Layout>
        </Container></section>
    );
};

export default SearchPage;
