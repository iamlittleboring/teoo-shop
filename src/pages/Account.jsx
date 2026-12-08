import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../lib/auth";
import { sdk } from "../lib/medusa";
import { Seo } from "../lib/seo";
import { Notice, Skeleton } from "../ui/feedback";
import { EASE, MaskLines, Page } from "../ui/motion";
import { TABS } from "./account/AccountTabs";
import { NEXT_KEY, LoginForm, RegisterForm, ResetConfirmForm, ResetForm } from "./account/AuthForms";

import { AuthWrap, Card, Tabs, Shell, FlowNotice, AccountTitle, ViewTitle } from "./Account.styled";

// Query params of the email/Google links; removed from the URL once handled.
const FLOW_KEYS = ["reset-password", "verify-email", "email", "token", "google_return", "code", "state"];

const AccountPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const { customer, isLoading, completeGoogleLogin } = useAuth();

    // Read once: the params are cleared from the URL after handling.
    const [flow] = useState(() => ({
        type: params.get("reset-password") === "confirm" ? "reset-confirm" : params.get("verify-email") === "confirm" ? "verify" : params.get("google_return") === "1" ? "google" : null,
        email: params.get("email") || "",
        token: params.get("token") || "",
        code: params.get("code"),
        state: params.get("state"),
    }));
    const [view, setView] = useState(flow.type === "reset-confirm" ? "reset-confirm" : "login");
    const [flowStatus, setFlowStatus] = useState(() =>
        flow.type === "verify" ? { tone: "info", text: t("account.verify.pending") } : flow.type === "google" ? { tone: "info", text: t("account.googlePending") } : null
    );
    // Checkout sends guests here; the Google round trip drops the query, so GoogleButton keeps it in sessionStorage.
    const [toCheckout] = useState(() => (params.get("next") || (flow.type === "google" && sessionStorage.getItem(NEXT_KEY))) === "checkout");
    const handled = useRef(false);

    const clearFlowParams = () => {
        const next = new URLSearchParams(params);
        FLOW_KEYS.forEach((k) => next.delete(k));
        setParams(next, { replace: true });
    };

    useEffect(() => {
        if (handled.current) return;
        handled.current = true;
        if (flow.type === "verify") {
            sdk.client
                .fetch("/store/customers/verify-email", { method: "POST", body: { email: flow.email, token: flow.token } })
                .then(() => setFlowStatus({ tone: "success", text: t("account.verify.success") }))
                .catch(() => setFlowStatus({ tone: "error", text: t("account.verify.error") }))
                .finally(clearFlowParams);
        }
        if (flow.type === "google") {
            completeGoogleLogin({ code: flow.code, state: flow.state })
                .then(() => setFlowStatus(null))
                .catch(() => setFlowStatus({ tone: "error", text: t("account.googleError") }))
                .finally(clearFlowParams);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (isLoading) {
        return (
            <Page>
                <Seo title={t("account.title")} noindex />
                <Shell>
                    <Skeleton $w="40%" $h="64px" />
                </Shell>
            </Page>
        );
    }

    if (customer && toCheckout) return <Navigate to="/checkout" replace />;

    if (customer) {
        const tab = TABS[params.get("tab")] ? params.get("tab") : "orders";
        const Tab = TABS[tab];
        const openTab = (key) => {
            const next = new URLSearchParams(params);
            next.set("tab", key);
            setParams(next, { replace: true });
        };
        return (
            <Page>
                <Seo title={t("account.title")} noindex />
                <Shell>
                    {flowStatus && <FlowNotice tone={flowStatus.tone}>{flowStatus.text}</FlowNotice>}
                    <AccountTitle as="h1">
                        <MaskLines lines={[t("account.hello", { name: customer.first_name || customer.email })]} />
                    </AccountTitle>
                    <Tabs role="tablist">
                        {Object.keys(TABS).map((key) => (
                            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => openTab(key)}>
                                {t(`account.tabs.${key}`)}
                                {tab === key && <motion.span data-bar layoutId="account-tab" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                            </button>
                        ))}
                    </Tabs>
                    <AnimatePresence mode="wait">
                        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} role="tabpanel">
                            <Tab />
                        </motion.div>
                    </AnimatePresence>
                </Shell>
            </Page>
        );
    }

    const titles = {
        login: t("account.login"),
        register: t("account.register"),
        reset: t("account.reset.title"),
        "reset-confirm": t("account.reset.confirmTitle"),
    };

    return (
        <Page>
            <Seo title={t("account.title")} noindex />
            <AuthWrap>
                <ViewTitle key={view}>
                    <MaskLines lines={[titles[view]]} />
                </ViewTitle>
                <AnimatePresence mode="wait">
                    <Card key={view} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EASE }}>
                        {flowStatus && <Notice tone={flowStatus.tone}>{flowStatus.text}</Notice>}
                        {toCheckout && !flowStatus && <Notice>{t("account.checkoutLogin")}</Notice>}
                        {view === "login" && <LoginForm onSwitch={setView} />}
                        {view === "register" && <RegisterForm onSwitch={setView} />}
                        {view === "reset" && <ResetForm onSwitch={setView} />}
                        {view === "reset-confirm" && (
                            <ResetConfirmForm
                                email={flow.email}
                                token={flow.token}
                                onDone={() => {
                                    clearFlowParams();
                                    setView("login");
                                    navigate("/account", { replace: true });
                                }}
                            />
                        )}
                    </Card>
                </AnimatePresence>
            </AuthWrap>
        </Page>
    );
};

export default AccountPage;
