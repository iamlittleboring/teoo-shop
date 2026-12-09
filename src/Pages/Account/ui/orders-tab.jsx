import { useState } from "react";
import { useTranslation } from "react-i18next";

import { formatDate, useAsync } from "@shared/lib";
import { Skeleton, Small, Stack, Title } from "@shared/styles";
import EmptyState from "@shared/ui/EmptyState";
import ErrorState from "@shared/ui/ErrorState";
import Price from "@shared/ui/Price";

import { getOrders } from "../api";
import OrderTracking from "./order-tracking";
import Styled from "./styled";

const OrderCard = ({ order }) => {
    const { t, i18n } = useTranslation();
    const fulfillment = order.fulfillment_status || "not_fulfilled";
    const payment = order.payment_status || "not_paid";
    const items = order.items || [];

    return (
        <Styled.OrderCard>
            <header>
                <div>
                    <Title>{t("account.orders.number", { id: order.display_id })}</Title>
                    <Small>{formatDate(order.created_at, i18n.language)}</Small>
                </div>
                <Styled.Pills>
                    <Styled.Pill>{t(`account.orders.fulfillment.${fulfillment}`, { defaultValue: fulfillment })}</Styled.Pill>
                    <Styled.Pill>{t(`account.orders.payment.${payment}`, { defaultValue: payment })}</Styled.Pill>
                    <strong>
                        <Price amount={order.total} currency={order.currency_code} />
                    </strong>
                </Styled.Pills>
            </header>
            <ul aria-label={t("account.orders.items", { count: items.length })}>
                {items.map((item) => (
                    <li key={item.id} title={`${item.product_title} ${item.variant_title} × ${item.quantity}`}>
                        {item.thumbnail ? <img src={item.thumbnail} alt={item.product_title} /> : <span data-ph />}
                    </li>
                ))}
            </ul>
            <OrderTracking order={order} />
        </Styled.OrderCard>
    );
};

const OrdersTab = () => {
    const { t } = useTranslation();
    const [pages, setPages] = useState(1);
    const { data, isLoading, error, retry } = useAsync(() => getOrders(pages), [pages]);

    if (error) {
        return <ErrorState message={t("account.orders.error")} onRetry={retry} />;
    }

    if (isLoading && !data) {
        return (
            <Stack $gap={12}>
                <Skeleton $h="120px" />
                <Skeleton $h="120px" />
            </Stack>
        );
    }

    const orders = data?.orders || [];

    if (!orders.length) {
        return <EmptyState title={t("account.orders.empty")} text={t("account.orders.emptyText")} />;
    }

    const hasMore = (data.count || 0) > orders.length;

    return (
        <Stack $gap={0}>
            {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
            ))}
            {hasMore && (
                <Styled.MoreButton $variant="outline" onClick={() => setPages((count) => count + 1)} disabled={isLoading}>
                    {t("account.orders.more")}
                </Styled.MoreButton>
            )}
        </Stack>
    );
};

export default OrdersTab;
