import { Minus, Plus } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { Hidden } from "@shared/styles";

import Styled from "./styled";

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 99;

const QuantityStepper = ({ quantity, onChange }) => {
    const { t } = useTranslation();

    const handleOnDecrease = () => {
        onChange((current) => Math.max(MIN_QUANTITY, current - 1));
    };

    const handleOnIncrease = () => {
        onChange((current) => Math.min(MAX_QUANTITY, current + 1));
    };

    return (
        <Styled.Qty>
            <button type="button" aria-label={t("cart.decrease")} onClick={handleOnDecrease}>
                <Minus size={14} />
            </button>
            <span aria-live="polite">
                <Hidden>{t("product.quantity")}: </Hidden>
                {quantity}
            </span>
            <button type="button" aria-label={t("cart.increase")} onClick={handleOnIncrease}>
                <Plus size={14} />
            </button>
        </Styled.Qty>
    );
};

export default QuantityStepper;
