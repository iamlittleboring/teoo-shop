import { Tag, X } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { CartLines } from "../../components/CartDrawer";
import { useCart } from "../../lib/cart";
import { readAmount } from "../../lib/format";
import { Button } from "../../ui/Button";
import { Price } from "../../ui/feedback";
import { Input } from "../../ui/form";
import { Small, Stack } from "../../ui/layout";

const Summary = styled.aside`
    display: grid;
    gap: 20px;
    padding: 24px;
    background: ${({ theme }) => theme.color.elevated};
    @media (min-width: 1024px) {
        position: sticky;
        top: calc(${({ theme }) => theme.layout.header} + 24px);
    }
    ul {
        padding: 0 !important;
    }
`;

const Line = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: ${({ $big }) => ($big ? "1.125rem" : "0.9375rem")};
    font-weight: ${({ $big }) => ($big ? 600 : 400)};
    color: ${({ theme, $muted }) => ($muted ? theme.color.muted : theme.color.text)};
`;

const PromoForm = styled.form`
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
`;

const PromoTag = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 10px;
    border: 1px dashed ${({ theme }) => theme.color.lineStrong};
    background: transparent;
    font-size: 0.8125rem;
    font-weight: 560;
`;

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
    const shippingTotal = readAmount(cart?.shipping_total);
    const discount = readAmount(cart?.discount_total);
    const total = readAmount(cart?.total) || subtotal + shippingTotal;
    const fee = cashOnDelivery ? Math.round(total * 0.01 + 10) : 0;
    const itemsSubtotal = discount ? readAmount(cart?.original_item_total) || subtotal + discount : subtotal;
    const codes = (cart?.promotions || []).filter((p) => p.code);

    return (
        <Summary aria-label={t("checkout.summary")}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 600 }}>{t("checkout.summary")}</h2>
            <CartLines compact />
            <PromoForm onSubmit={submitPromo}>
                <Input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder={t("checkout.promo")} aria-label={t("checkout.promo")} />
                <Button type="submit" $variant="outline" $size="s" style={{ minHeight: 52 }} disabled={!promo.trim() || isUpdating}>
                    {t("checkout.promoApply")}
                </Button>
            </PromoForm>
            {promoError && <Small style={{ color: "inherit" }} role="alert">{promoError}</Small>}
            {codes.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {codes.map((p) => (
                        <PromoTag key={p.id} type="button" onClick={() => removePromotion(p.code).catch(() => {})} aria-label={t("checkout.promoRemove", { code: p.code })}>
                            <Tag size={14} /> {p.code} <X size={12} />
                        </PromoTag>
                    ))}
                </div>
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
                <Line $big style={{ paddingTop: 12, borderTop: "1px solid currentColor", borderColor: "inherit" }}>
                    <span>{fee > 0 ? t("checkout.totalOnDelivery") : t("checkout.total")}</span>
                    <Price amount={total + fee} currency={currency} />
                </Line>
            </Stack>
        </Summary>
    );
};

export { OrderSummary };
