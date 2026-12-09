import { AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";

import { EASE } from "@shared/config/motion";
import { Display } from "@shared/styles";
import MaskLines from "@shared/ui/MaskLines";
import Notice from "@shared/ui/Notice";

import LoginForm from "./login-form";
import RegisterForm from "./register-form";
import ResetConfirmForm from "./reset-confirm-form";
import ResetForm from "./reset-form";
import Styled from "./styled";

const AuthView = ({ view, onViewChange, flow, flowStatus, isToCheckout }) => {
    const { t } = useTranslation();

    const titles = {
        login: t("account.login"),
        register: t("account.register"),
        reset: t("account.reset.title"),
        "reset-confirm": t("account.reset.confirmTitle"),
    };

    return (
        <Styled.AuthWrap>
            <Display key={view} $size="clamp(2.6rem, 6vw, 5rem)">
                <MaskLines lines={[titles[view]]} />
            </Display>
            <AnimatePresence mode="wait">
                <Styled.Card
                    key={view}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: EASE }}
                >
                    {flowStatus && <Notice tone={flowStatus.tone}>{flowStatus.text}</Notice>}
                    {isToCheckout && !flowStatus && <Notice>{t("account.checkoutLogin")}</Notice>}
                    {view === "login" && <LoginForm onSwitch={onViewChange} />}
                    {view === "register" && <RegisterForm onSwitch={onViewChange} />}
                    {view === "reset" && <ResetForm onSwitch={onViewChange} />}
                    {view === "reset-confirm" && (
                        <ResetConfirmForm email={flow.email} token={flow.token} onDone={() => onViewChange("login")} />
                    )}
                </Styled.Card>
            </AnimatePresence>
        </Styled.AuthWrap>
    );
};

export default AuthView;
