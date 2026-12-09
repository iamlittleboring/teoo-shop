import { useTranslation } from "react-i18next";

import { useAsync } from "@shared/lib";
import { Small } from "@shared/styles";

import { getOrderTracking } from "../api";
import { formatNpDate, getParcels } from "../lib/order-tracking";
import Styled from "./styled";

const ParcelDate = ({ live }) => {
    const { t } = useTranslation();

    if (live?.receivedAt) {
        return <Small>{t("account.orders.received", { date: formatNpDate(live.receivedAt) })}</Small>;
    }

    if (live?.scheduledDelivery) {
        return <Small>{t("account.orders.expected", { date: formatNpDate(live.scheduledDelivery) })}</Small>;
    }

    return null;
};

// Live status from Nova Poshta under the order; the carrier link stays as a fallback.
const OrderTracking = ({ order }) => {
    const { t } = useTranslation();
    const parcels = getParcels(order);
    const { data } = useAsync(
        () => (parcels.length ? getOrderTracking(order.id) : null),
        [order.id, parcels.length]
    );

    return parcels.map((parcel) => {
        const live = data?.parcels?.find((item) => item.number === parcel.number);

        return (
            <Styled.ParcelBox key={parcel.number}>
                <Small>{t("account.orders.tracking", { number: parcel.number })}</Small>
                {live?.status && <strong>{live.status}</strong>}
                <ParcelDate live={live} />
                {live?.warehouse && <Small>{[live.city, live.warehouse].filter(Boolean).join(", ")}</Small>}
                <Small>
                    <Styled.TrackLink href={parcel.url} target="_blank" rel="noopener noreferrer">
                        {t("account.orders.track")}
                    </Styled.TrackLink>
                </Small>
            </Styled.ParcelBox>
        );
    });
};

export default OrderTracking;
