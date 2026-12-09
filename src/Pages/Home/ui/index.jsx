import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { getCatalog } from "@entities/ProductCard";
import { useAsync, useProductPreorders } from "@shared/lib";
import { Container, Hidden, Skeleton } from "@shared/styles";
import ErrorState from "@shared/ui/ErrorState";
import Page from "@shared/ui/Page";
import Seo from "@shared/ui/Seo";
import { HomeHero } from "@widgets/HomeHero";

import { getHeroSlides } from "../api";
import { buildSlides } from "../lib/build-slides";
import { getOtherProducts } from "../lib/other-products";
import AlsoInStore from "./also-in-store";
import Categories from "./categories";
import Manifesto from "./manifesto";
import Marquee from "./marquee";
import Styled from "./styled";

const loadHomeData = () => Promise.all([getCatalog(), getHeroSlides()]);

const HomePage = () => {
    const { t } = useTranslation();
    const { data, isLoading, error, retry } = useAsync(loadHomeData, []);
    const products = useMemo(() => data?.[0] || [], [data]);
    const configuredSlides = data?.[1];
    const preorders = useProductPreorders(products);

    // Re-read when a countdown hits zero so phases (announced -> open -> over) are recomputed.
    const [now, setNow] = useState(() => Date.now());

    const handleOnExpire = useCallback(() => {
        setNow(Date.now());
    }, []);

    const slides = useMemo(
        () => buildSlides(products, preorders, configuredSlides, now),
        [products, preorders, configuredSlides, now]
    );

    const otherProducts = useMemo(() => getOtherProducts(products, slides), [products, slides]);

    if (error) {
        return (
            <Page>
                <Seo />
                <Container>
                    <ErrorState message={t("errors.loadProducts")} onRetry={retry} />
                </Container>
            </Page>
        );
    }

    if (isLoading) {
        return (
            <Page>
                <Seo />
                <Hidden as="h1">{t("seo.title")}</Hidden>
                <Styled.AlsoWrap>
                    <Skeleton $w="55%" $h="96px" />
                    <Skeleton $h="60vh" />
                </Styled.AlsoWrap>
            </Page>
        );
    }

    return (
        <Page>
            <Seo />
            <Hidden as="h1">{t("seo.title")}</Hidden>
            {slides.length > 0 && <HomeHero slides={slides} onExpire={handleOnExpire} />}
            <Marquee />
            {otherProducts.length > 0 && <AlsoInStore products={otherProducts} preorders={preorders} />}
            <Manifesto />
            <Categories products={products} />
        </Page>
    );
};

export default HomePage;
