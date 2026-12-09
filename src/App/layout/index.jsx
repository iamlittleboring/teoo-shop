import { Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router-dom";

import { CartModal } from "@features/CartModal";
import { ConsentBanner } from "@features/ConsentBanner";
import { Skeleton } from "@shared/styles";
import { Footer } from "@widgets/Footer";
import { Header } from "@widgets/Header";

import AccountFlowRedirect from "./account-flow-redirect";
import Styled from "./styled";

const PageFallback = () => {
    return (
        <Styled.Fallback>
            <Skeleton $w="40%" $h="48px" />
            <Skeleton $h="320px" />
        </Styled.Fallback>
    );
};

// Rendered before the page so it scrolls before the page's own mount effects run.
const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname]);

    return null;
};

const Layout = () => {
    const { t } = useTranslation();

    return (
        <Styled.Shell>
            <Styled.SkipLink href="#main">{t("nav.skip")}</Styled.SkipLink>
            <AccountFlowRedirect />
            <Header />
            <ScrollToTop />
            <Suspense fallback={<PageFallback />}>
                <Outlet />
            </Suspense>
            <Footer />
            <CartModal />
            <ConsentBanner />
        </Styled.Shell>
    );
};

export default Layout;
