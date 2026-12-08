import { useTranslation } from "react-i18next";

import { formatDate, formatPrice } from "../lib/format";
import { Button } from "./Button";
import { Hidden } from "./layout";

import { Skeleton, NoticeBox, EmptyBox, PriceBox, Badge } from "./feedback.styled";

const Notice = ({ tone = "info", children, ...rest }) => (
    <NoticeBox $tone={tone} role={tone === "error" ? "alert" : "status"} {...rest}>
        {children}
    </NoticeBox>
);

const EmptyState = ({ title, text, action }) => (
    <EmptyBox>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        {action}
    </EmptyBox>
);

const ErrorState = ({ message, onRetry }) => {
    const { t } = useTranslation();
    return (
        <EmptyState
            title={message || t("errors.generic")}
            action={
                onRetry && (
                    <Button $variant="outline" $size="s" onClick={onRetry}>
                        {t("commerce.retry")}
                    </Button>
                )
            }
        />
    );
};

const Price = ({ amount, original, currency = "uah" }) => {
    const { t, i18n } = useTranslation();
    return (
        <PriceBox $sale={Boolean(original)}>
            {original && <Hidden>{t("product.priceNow")} </Hidden>}
            <ins>{formatPrice(amount, i18n.language, currency)}</ins>
            {original && (
                <s>
                    <Hidden>{t("product.priceWas")} </Hidden>
                    {formatPrice(original, i18n.language, currency)}
                </s>
            )}
        </PriceBox>
    );
};

const PreorderNotice = ({ preorder }) => {
    const { t, i18n } = useTranslation();
    if (!preorder) return null;
    const date = formatDate(preorder.available_date, i18n.language);
    return (
        <Notice tone="info">
            <strong>{t("commerce.preorder")}</strong>
            {date && <span>. {t("commerce.shipsOn", { date })}</span>}
        </Notice>
    );
};

export { Badge, EmptyState, ErrorState, Notice, PreorderNotice, Price, Skeleton };
