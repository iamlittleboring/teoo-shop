import { X } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { Small } from "@shared/styles";

import Styled from "./styled";

const ActiveFilters = ({ filters, count, isLoading, onUpdate }) => {
    const { t } = useTranslation();
    const isPriceFiltered = filters.min || filters.max;

    return (
        <Styled.Active>
            <Small role="status">{isLoading ? " " : t("catalog.count", { count })}</Small>
            {filters.stock && (
                <button type="button" onClick={() => onUpdate({ stock: "" })}>
                    {t("catalog.inStock")} <X size={12} />
                </button>
            )}
            {isPriceFiltered && (
                <button type="button" onClick={() => onUpdate({ min: "", max: "" })}>
                    {filters.min || 0} - {filters.max || "∞"} <X size={12} />
                </button>
            )}
        </Styled.Active>
    );
};

export default ActiveFilters;
