import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import styled from "styled-components";

import { setConsent, useConsent } from "../lib/analytics";
import { Button } from "../ui/Button";

const Bar = styled.section`
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: 12px;
    z-index: ${({ theme }) => theme.z.toast};
    max-width: 560px;
    display: grid;
    gap: 16px;
    padding: 20px;
    background: ${({ theme }) => theme.color.elevated};
    color: ${({ theme }) => theme.color.text};
    border: 1px solid ${({ theme }) => theme.color.line};
    box-shadow: ${({ theme }) => theme.shadow};
    font-size: 0.875rem;
    p {
        color: ${({ theme }) => theme.color.muted};
    }
    a {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
`;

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
