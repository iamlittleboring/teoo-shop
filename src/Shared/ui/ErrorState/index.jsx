import { useTranslation } from "react-i18next";

import { Button } from "@shared/ui/Button";
import EmptyState from "@shared/ui/EmptyState";

const ErrorState = ({ message, onRetry }) => {
    const { t } = useTranslation();

    const retryButton = onRetry ? (
        <Button $variant="outline" $size="s" onClick={onRetry}>
            {t("commerce.retry")}
        </Button>
    ) : null;

    return <EmptyState title={message || t("errors.generic")} action={retryButton} />;
};

export default ErrorState;
