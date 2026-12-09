import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { setConsent, useConsent } from "@shared/lib";
import { Button } from "@shared/ui/Button";

import Styled from "./styled";

const ConsentBanner = () => {
    const { t } = useTranslation();
    const { choice, open } = useConsent();

    if (choice && !open) {
        return null;
    }

    const handleOnAccept = () => {
        setConsent("granted");
    };

    const handleOnReject = () => {
        setConsent("denied");
    };

    return (
        <Styled.Box role="dialog" aria-labelledby="consent-title" aria-live="polite">
            <strong id="consent-title">{t("consent.title")}</strong>
            <p>
                {t("consent.text")} <Link to="/privacy">{t("footer.privacy")}</Link>
            </p>
            <div>
                <Button $size="s" onClick={handleOnAccept}>
                    {t("consent.accept")}
                </Button>
                <Button $size="s" $variant="outline" onClick={handleOnReject}>
                    {t("consent.reject")}
                </Button>
            </div>
        </Styled.Box>
    );
};

export default ConsentBanner;
