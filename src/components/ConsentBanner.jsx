import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { setConsent, useConsent } from "../lib/analytics";
import { Button } from "../ui/Button";

import { Bar } from "./ConsentBanner.styled";

const ConsentBanner = () => {
    const { t } = useTranslation();
    const { choice, open } = useConsent();
    if (choice && !open) return null;
    return (
        <Bar role="dialog" aria-labelledby="consent-title" aria-live="polite">
            <strong id="consent-title">{t("consent.title")}</strong>
            <p>
                {t("consent.text")} <Link to="/privacy">{t("footer.privacy")}</Link>
            </p>
            <div>
                <Button $size="s" onClick={() => setConsent("granted")}>
                    {t("consent.accept")}
                </Button>
                <Button $size="s" $variant="outline" onClick={() => setConsent("denied")}>
                    {t("consent.reject")}
                </Button>
            </div>
        </Bar>
    );
};

export { ConsentBanner };
