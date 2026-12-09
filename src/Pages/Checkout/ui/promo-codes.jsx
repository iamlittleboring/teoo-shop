import { Tag, X } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useCart } from "@shared/lib";
import { Input } from "@shared/styles";

import Styled from "./styled";

const isCodeApplied = (cart, code) => {
    return (cart?.promotions || []).some((promotion) => promotion.code?.toLowerCase() === code.toLowerCase());
};

const PromoCodes = () => {
    const { t } = useTranslation();
    const { cart, applyPromotion, removePromotion, isUpdating } = useCart();
    const [promo, setPromo] = useState("");
    const [promoError, setPromoError] = useState(null);
    const codes = (cart?.promotions || []).filter((promotion) => promotion.code);

    const handleOnSubmit = async (event) => {
        event.preventDefault();

        const code = promo.trim();

        if (!code) {
            return;
        }

        setPromoError(null);

        try {
            const nextCart = await applyPromotion(code);

            if (isCodeApplied(nextCart, code)) {
                setPromo("");
            } else {
                setPromoError(t("checkout.promoInvalid"));
            }
        } catch {
            setPromoError(t("checkout.promoInvalid"));
        }
    };

    const handleOnRemove = (code) => {
        removePromotion(code).catch(() => {});
    };

    return (
        <>
            <Styled.PromoForm onSubmit={handleOnSubmit}>
                <Input
                    value={promo}
                    onChange={(event) => setPromo(event.target.value)}
                    placeholder={t("checkout.promo")}
                    aria-label={t("checkout.promo")}
                />
                <Styled.PromoButton type="submit" $variant="outline" $size="s" disabled={!promo.trim() || isUpdating}>
                    {t("checkout.promoApply")}
                </Styled.PromoButton>
            </Styled.PromoForm>
            {promoError && <Styled.PromoError role="alert">{promoError}</Styled.PromoError>}
            {codes.length > 0 && (
                <Styled.PromoCodes>
                    {codes.map((promotion) => (
                        <Styled.PromoTag
                            key={promotion.id}
                            type="button"
                            onClick={() => handleOnRemove(promotion.code)}
                            aria-label={t("checkout.promoRemove", { code: promotion.code })}
                        >
                            <Tag size={14} /> {promotion.code} <X size={12} />
                        </Styled.PromoTag>
                    ))}
                </Styled.PromoCodes>
            )}
        </>
    );
};

export default PromoCodes;
