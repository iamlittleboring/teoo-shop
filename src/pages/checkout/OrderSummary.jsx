import { Tag, X } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CartLines } from "../../components/CartDrawer";
import { useCart } from "../../lib/cart";
import { Price } from "../../ui/feedback";
import { Input } from "../../ui/form";
import { Stack } from "../../ui/layout";

import { Summary, Line, PromoForm, PromoTag, SummaryTitle, PromoButton, PromoError, PromoCodes, TotalLine } from "./OrderSummary.styled";

// Cart lines, promo codes and totals. With `cashOnDelivery` the carrier's fee
// (NovaPay tariff: 1% + 10 UAH) is shown on top: the carrier collects it, not the site.
const OrderSummary = ({ cashOnDelivery }) => {
    const { t } = useTranslation();
    const { cart, subtotal, currency, applyPromotion, removePromotion, isUpdating } = useCart();
    const [promo, setPromo] = useState("");
    const [promoError, setPromoError] = useState(null);

    const submitPromo = async (e) => {
        e.preventDefault();
        const value = promo.trim();
        if (!value) return;
        setPromoError(null);
        try {
            const next = await applyPromotion(value);
            const applied = (next?.promotions || []).some((p) => p.code?.toLowerCase() === value.toLowerCase());
            if (applied) setPromo("");
            else setPromoError(t("checkout.promoInvalid"));
        } catch {
            setPromoError(t("checkout.promoInvalid"));
        }
    };

    const method = cart?.shipping_methods?.[0];
    const shippingTotal = cart?.shipping_total ?? 0;
    const discount = cart?.discount_total ?? 0;
    const total = cart?.total ?? 0;
    const fee = cashOnDelivery ? Math.round(total * 0.01 + 10) : 0;
    const itemsSubtotal = discount ? cart.original_item_total : subtotal;
    const codes = (cart?.promotions || []).filter((p) => p.code);

    return (
        <Summary aria-label={t("checkout.summary")}>
            <SummaryTitle>{t("checkout.summary")}</SummaryTitle>
            <CartLines compact />
            <PromoForm onSubmit={submitPromo}>
                <Input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder={t("checkout.promo")} aria-label={t("checkout.promo")} />
                <PromoButton type="submit" $variant="outline" $size="s" disabled={!promo.trim() || isUpdating}>
                    {t("checkout.promoApply")}
                </PromoButton>
            </PromoForm>
            {promoError && <PromoError role="alert">{promoError}</PromoError>}
            {codes.length > 0 && (
                <PromoCodes>
                    {codes.map((p) => (
                        <PromoTag key={p.id} type="button" onClick={() => removePromotion(p.code).catch(() => {})} aria-label={t("checkout.promoRemove", { code: p.code })}>
                            <Tag size={14} /> {p.code} <X size={12} />
                        </PromoTag>
                    ))}
                </PromoCodes>
            )}
            <Stack $gap={10}>
                <Line>
                    <span>{t("checkout.subtotal")}</span>
                    <Price amount={itemsSubtotal} currency={currency} />
                </Line>
                {discount > 0 && (
                    <Line>
                        <span>{t("checkout.discount")}</span>
                        <span>
                            −<Price amount={discount} currency={currency} />
                        </span>
                    </Line>
                )}
                <Line $muted={!method}>
                    <span>{t("checkout.shipping")}</span>
                    {!method ? <span>{t("checkout.shippingLater")}</span> : shippingTotal ? <Price amount={shippingTotal} currency={currency} /> : <span>{t("checkout.free")}</span>}
                </Line>
                {fee > 0 && (
                    <Line>
                        <span>{t("checkout.codFee")}</span>
                        <Price amount={fee} currency={currency} />
                    </Line>
                )}
                <TotalLine $big>
                    <span>{fee > 0 ? t("checkout.totalOnDelivery") : t("checkout.total")}</span>
                    <Price amount={total + fee} currency={currency} />
                </TotalLine>
            </Stack>
        </Summary>
    );
};

export { OrderSummary };
