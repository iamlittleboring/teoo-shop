import { GoogleLogo } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAuth, useSubmit } from "@shared/lib";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";

import { NEXT_KEY } from "../config";

const GoogleButton = () => {
    const { t } = useTranslation();
    const { loginWithGoogle } = useAuth();
    const [params] = useSearchParams();
    const [state, run] = useSubmit();

    const handleOnClick = () => {
        sessionStorage.setItem(NEXT_KEY, params.get("next") || "");
        run(loginWithGoogle);
    };

    return (
        <>
            {state.error && <Notice tone="error">{t("account.googleError")}</Notice>}
            <Button $variant="outline" $block disabled={state.busy} onClick={handleOnClick}>
                <GoogleLogo size={18} weight="bold" /> {t("account.google")}
            </Button>
        </>
    );
};

export default GoogleButton;
