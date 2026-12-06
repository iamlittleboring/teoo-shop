import { Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { CartDrawer } from "../components/CartDrawer";
import { ConsentBanner } from "../components/ConsentBanner";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { Skeleton } from "../ui/feedback";

import { SkipLink, Shell, Fallback } from "./Layout.styled";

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
    <Fallback>
        <Skeleton $w="40%" $h="48px" />
        <Skeleton $h="320px" />
    </Fallback>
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
