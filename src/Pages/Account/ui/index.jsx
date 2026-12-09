import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useSearchParams } from "react-router-dom";

import { patchSearchParams, useAuth } from "@shared/lib";
import { Skeleton } from "@shared/styles";
import Page from "@shared/ui/Page";
import Seo from "@shared/ui/Seo";

import { verifyEmail } from "../api";
import { FLOW_KEYS, NEXT_KEY } from "../config";
import { readFlow } from "../lib/read-flow";
import AuthView from "./auth-view";
import CustomerView from "./customer-view";
import Styled from "./styled";

const getInitialFlowStatus = (flow, t) => {
    if (flow.type === "verify") {
        return { tone: "info", text: t("account.verify.pending") };
    }

    if (flow.type === "google") {
        return { tone: "info", text: t("account.googlePending") };
    }

    return null;
};

// Checkout sends guests here; the Google round trip drops the query, so GoogleButton keeps it in sessionStorage.
const getIsToCheckout = (params, flow) => {
    const next = params.get("next") || (flow.type === "google" && sessionStorage.getItem(NEXT_KEY));

    return next === "checkout";
};

const AccountPage = () => {
    const { t } = useTranslation();
    const [params, setParams] = useSearchParams();
    const { customer, isLoading, completeGoogleLogin } = useAuth();

    // Read once: the params are cleared from the URL after handling.
    const [flow] = useState(() => readFlow(params));
    const [view, setView] = useState(flow.type === "reset-confirm" ? "reset-confirm" : "login");
    const [flowStatus, setFlowStatus] = useState(() => getInitialFlowStatus(flow, t));
    const [isToCheckout] = useState(() => getIsToCheckout(params, flow));
    const isHandledRef = useRef(false);

    useEffect(() => {
        if (isHandledRef.current) {
            return;
        }

        isHandledRef.current = true;

        // One-time tokens must not stay in the address bar and history.
        if (flow.type) {
            const patch = Object.fromEntries(FLOW_KEYS.map((key) => [key, ""]));
            setParams(patchSearchParams(params, patch), { replace: true });
        }

        if (flow.type === "verify") {
            verifyEmail(flow.email, flow.token)
                .then(() => setFlowStatus({ tone: "success", text: t("account.verify.success") }))
                .catch(() => setFlowStatus({ tone: "error", text: t("account.verify.error") }));
        }

        if (flow.type === "google") {
            completeGoogleLogin({ code: flow.code, state: flow.state })
                .then(() => setFlowStatus(null))
                .catch(() => setFlowStatus({ tone: "error", text: t("account.googleError") }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (isLoading) {
        return (
            <Page>
                <Seo title={t("account.title")} noindex />
                <Styled.Shell>
                    <Skeleton $w="40%" $h="64px" />
                </Styled.Shell>
            </Page>
        );
    }

    if (customer && isToCheckout) {
        return <Navigate to="/checkout" replace />;
    }

    return (
        <Page>
            <Seo title={t("account.title")} noindex />
            {customer ? (
                <CustomerView customer={customer} flowStatus={flowStatus} />
            ) : (
                <AuthView
                    view={view}
                    onViewChange={setView}
                    flow={flow}
                    flowStatus={flowStatus}
                    isToCheckout={isToCheckout}
                />
            )}
        </Page>
    );
};

export default AccountPage;
