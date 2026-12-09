import { motion } from "motion/react";
import { useTranslation } from "react-i18next";

import { TAB_SPRING } from "@shared/config/motion";

import { PRESALE_CHIP } from "../config";
import Styled from "./styled";

const CategoryChips = ({ categories, hasPresales, filters, onSelect }) => {
    const { t } = useTranslation();

    const chips = [{ handle: "", name: t("catalog.all") }];

    if (hasPresales) {
        chips.push({ handle: PRESALE_CHIP, name: t("commerce.presale") });
    }

    chips.push(...categories);

    const isChipActive = (handle) => {
        if (handle === PRESALE_CHIP) {
            return filters.presale;
        }

        return !filters.presale && filters.category === handle;
    };

    return (
        <Styled.Chips role="group" aria-label={t("catalog.categories")}>
            {chips.map((chip) => {
                const isActive = isChipActive(chip.handle);

                return (
                    <Styled.Chip
                        key={chip.handle || "all"}
                        type="button"
                        aria-pressed={isActive}
                        $active={isActive}
                        onClick={() => onSelect(chip.handle)}
                    >
                        {isActive && <motion.span layoutId="chip" transition={TAB_SPRING} />}
                        {chip.name}
                    </Styled.Chip>
                );
            })}
        </Styled.Chips>
    );
};

export default CategoryChips;
