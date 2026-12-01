import { useTranslation } from "react-i18next";
import styled, { keyframes } from "styled-components";

import { formatDate, formatPrice } from "../lib/format";
import { Button } from "./Button";

const shimmer = keyframes`
    from { background-position: 150% 0; }
    to { background-position: -50% 0; }
`;

const Skeleton = styled.div`
    width: ${({ $w = "100%" }) => $w};
    height: ${({ $h = "16px" }) => $h};
    aspect-ratio: ${({ $ratio }) => $ratio || "auto"};
    background: linear-gradient(
        100deg,
        ${({ theme }) => theme.color.skeleton} 40%,
        ${({ theme }) => theme.color.surface} 50%,
        ${({ theme }) => theme.color.skeleton} 60%
    );
    background-size: 200% 100%;
    animation: ${shimmer} 1.6s linear infinite;
`;

const NoticeBox = styled.div`
    padding: 14px 16px;
    border-left: 2px solid
        ${({ theme, $tone }) => ($tone === "error" ? theme.color.danger : $tone === "success" ? theme.color.success : theme.color.accent)};
    background: ${({ theme }) => theme.color.surface};
    font-size: 0.9375rem;
    color: ${({ theme }) => theme.color.text};
`;

const Notice = ({ tone = "info", children, ...rest }) => (
    <NoticeBox $tone={tone} role={tone === "error" ? "alert" : "status"} {...rest}>
        {children}
    </NoticeBox>
);

const EmptyBox = styled.div`
    display: grid;
    gap: 16px;
    justify-items: start;
    padding: 56px 0;
    h2 {
        font-size: 1.5rem;
        letter-spacing: -0.03em;
        font-weight: 600;
    }
    p {
        color: ${({ theme }) => theme.color.muted};
        max-width: 48ch;
    }
`;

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

const PriceBox = styled.span`
    display: inline-flex;
    gap: 10px;
    align-items: baseline;
    font-variant-numeric: tabular-nums;
    s {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.875em;
    }
    ins {
        text-decoration: none;
        color: ${({ $sale, theme }) => ($sale ? theme.color.accent : "inherit")};
    }
`;

const Price = ({ amount, original, currency = "uah" }) => {
    const { i18n } = useTranslation();
    return (
        <PriceBox $sale={Boolean(original)}>
            <ins>{formatPrice(amount, i18n.language, currency)}</ins>
            {original && <s>{formatPrice(original, i18n.language, currency)}</s>}
        </PriceBox>
    );
};

const Badge = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 9px;
    font-size: 0.75rem;
    font-weight: 560;
    letter-spacing: 0.01em;
    background: ${({ theme, $tone }) => ($tone === "accent" ? theme.color.accent : theme.color.elevated)};
    color: ${({ theme, $tone }) => ($tone === "accent" ? theme.color.accentText : theme.color.text)};
`;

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
