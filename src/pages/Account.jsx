import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";

import { useAuth } from "../lib/auth";
import { sdk } from "../lib/medusa";
import { Seo } from "../lib/seo";
import { Notice, Skeleton } from "../ui/feedback";
import { Container, Display } from "../ui/layout";
import { EASE, MaskLines, Page } from "../ui/motion";
import { TABS } from "./account/AccountTabs";
import { LoginForm, RegisterForm, ResetConfirmForm, ResetForm } from "./account/AuthForms";

// Query params of the email/Google links; removed from the URL once handled.
const FLOW_KEYS = ["reset-password", "verify-email", "email", "token", "google_return", "code", "state"];

const AuthWrap = styled(Container)`
    display: grid;
    gap: 40px;
    padding-top: 48px;
    @media (min-width: 1024px) {
        grid-template-columns: 1fr 1fr;
        gap: 96px;
        align-items: start;
    }
`;

const Card = styled(motion.div)`
    display: grid;
    gap: 20px;
    max-width: 480px;
    width: 100%;
`;

const Tabs = styled.div`
    display: flex;
    gap: 4px;
    overflow-x: auto;
    border-bottom: 1px solid ${({ theme }) => theme.color.line};
    margin: 32px 0 40px;
    scrollbar-width: none;
    button {
        position: relative;
        flex: none;
        padding: 14px 14px;
        border: 0;
        background: none;
        font-weight: 520;
        color: ${({ theme }) => theme.color.muted};
        &[aria-selected="true"] {
            color: ${({ theme }) => theme.color.text};
        }
    }
    span[data-bar] {
        position: absolute;
        left: 0;
        right: 0;
        bottom: -1px;
        height: 2px;
        background: ${({ theme }) => theme.color.text};
    }
`;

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
                <Container style={{ paddingTop: 48 }}>
                    <Skeleton $w="40%" $h="64px" />
                </Container>
            </Page>
        );
    }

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
                <Container style={{ paddingTop: 48 }}>
                    {flowStatus && <Notice tone={flowStatus.tone} style={{ marginBottom: 24 }}>{flowStatus.text}</Notice>}
                    <Display as="h1" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
                        <MaskLines lines={[t("account.hello", { name: customer.first_name || customer.email })]} />
                    </Display>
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
                </Container>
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
                <Display key={view} style={{ fontSize: "clamp(2.6rem, 6vw, 5rem)" }}>
                    <MaskLines lines={[titles[view]]} />
                </Display>
                <AnimatePresence mode="wait">
                    <Card key={view} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EASE }}>
                        {flowStatus && <Notice tone={flowStatus.tone}>{flowStatus.text}</Notice>}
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
