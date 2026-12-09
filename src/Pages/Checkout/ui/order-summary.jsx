import { useTranslation } from "react-i18next";

import { CartLines } from "@features/CartModal";
import { useCart } from "@shared/lib";
import { Stack } from "@shared/styles";
import Price from "@shared/ui/Price";

import PromoCodes from "./promo-codes";
import Styled from "./styled";

// Cart lines, promo codes and totals. With `cashOnDelivery` the total is what is paid on delivery;
// Nova Poshta's own fee for collecting it is not known here.
const OrderSummary = ({ cashOnDelivery }) => {
    const { t } = useTranslation();
    const { cart, subtotal, currency } = useCart();

    const method = cart?.shipping_methods?.[0];
    const shippingTotal = cart?.shipping_total ?? 0;
    const discount = cart?.discount_total ?? 0;
    const total = cart?.total ?? 0;
    const itemsSubtotal = discount ? cart.original_item_total : subtotal;

    const renderShipping = () => {
        if (!method) {
            return <span>{t("checkout.shippingLater")}</span>;
        }

        if (shippingTotal) {
            return <Price amount={shippingTotal} currency={currency} />;
        }

        return <span>{t("checkout.free")}</span>;
    };

    return (
        <Styled.Summary aria-label={t("checkout.summary")}>
            <Styled.SummaryTitle>{t("checkout.summary")}</Styled.SummaryTitle>
            <CartLines compact />
            <PromoCodes />
            <Stack $gap={10}>
                <Styled.Line>
                    <span>{t("checkout.subtotal")}</span>
                    <Price amount={itemsSubtotal} currency={currency} />
                </Styled.Line>
                {discount > 0 && (
                    <Styled.Line>
                        <span>{t("checkout.discount")}</span>
                        <span>
                            −<Price amount={discount} currency={currency} />
                        </span>
                    </Styled.Line>
                )}
                <Styled.Line $muted={!method}>
                    <span>{t("checkout.shipping")}</span>
                    {renderShipping()}
                </Styled.Line>
                <Styled.TotalLine $big>
                    <span>{cashOnDelivery ? t("checkout.totalOnDelivery") : t("checkout.total")}</span>
                    <Price amount={total} currency={currency} />
                </Styled.TotalLine>
            </Stack>
        </Styled.Summary>
    );
};

export default OrderSummary;
