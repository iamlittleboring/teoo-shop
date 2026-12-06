import { Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";

import { CartDrawer } from "../components/CartDrawer";
import { ConsentBanner } from "../components/ConsentBanner";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { Skeleton } from "../ui/feedback";
import { Container } from "../ui/layout";

const SkipLink = styled.a`
    position: absolute;
    left: 12px;
    top: -60px;
    z-index: 100;
    padding: 10px 14px;
    background: ${({ theme }) => theme.color.inverse};
    color: ${({ theme }) => theme.color.inverseText};
    &:focus {
        top: 12px;
    }
`;

const Shell = styled.div`
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    > main {
        flex: 1;
    }
`;

// Email links and OAuth land on "/?reset-password=confirm", "/?verify-email=confirm"
// or "/?google_return=1". Those flows live on /account, so forward the params there.
const ACCOUNT_FLOW_PARAMS = [
    ["reset-password", "confirm"],
    ["verify-email", "confirm"],
    ["google_return", "1"],
];

const AccountFlowRedirect = () => {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    useEffect(() => {
        if (pathname === "/account") return;
        const params = new URLSearchParams(search);
        if (ACCOUNT_FLOW_PARAMS.some(([k, v]) => params.get(k) === v)) {
            navigate(`/account${search}`, { replace: true });
        }
    }, [pathname, search, navigate]);
    return null;
};

const ScrollToTop = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [pathname]);
    return null;
};

const PageFallback = () => (
    <Container style={{ padding: "48px 0", display: "grid", gap: 16 }}>
        <Skeleton $w="40%" $h="48px" />
        <Skeleton $h="320px" />
    </Container>
);

const Layout = () => {
    const { t } = useTranslation();
    return (
        <Shell>
            <SkipLink href="#main">{t("nav.skip")}</SkipLink>
            <AccountFlowRedirect />
            <ScrollToTop />
            <Header />
            <Suspense fallback={<PageFallback />}>
                <Outlet />
            </Suspense>
            <Footer />
            <CartDrawer />
            <ConsentBanner />
        </Shell>
    );
};

export { Layout };
