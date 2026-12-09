import { Check } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";

import { formatDate } from "@shared/lib";

import Styled from "./styled";

const START_FORMAT = { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Kyiv" };

const AddButtonLabel = ({ product, variant, selected, preorder, presale, isAllChosen, isUpdating, status }) => {
    const { t, i18n } = useTranslation();

    const getLabel = () => {
        if (isUpdating) {
            return t("product.adding");
        }

        if (!variant?.inStock) {
            return t("product.outOfStock");
        }

        if (!isAllChosen) {
            const missingOption = product.options.find((option) => !selected[option.title]);
            return t("product.choose", { option: missingOption?.title || "" });
        }

        if (status === "added") {
            return (
                <>
                    <Check size={16} weight="bold" /> {t("product.added")}
                </>
            );
        }

        // Announced presales are visible before they open but cannot be ordered yet.
        if (presale?.phase === "upcoming") {
            return t("product.presaleOpens", { date: formatDate(presale.startsAt, i18n.language, START_FORMAT) });
        }

        if (preorder) {
            return t("product.preorder");
        }

        return t("product.addToCart");
    };

    let labelKey = "idle";

    if (isUpdating) {
        labelKey = "adding";
    } else if (status === "added") {
        labelKey = "added";
    }

    return (
        <AnimatePresence mode="wait" initial={false}>
            <Styled.AddLabel
                key={labelKey}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.25 }}
            >
                {getLabel()}
            </Styled.AddLabel>
        </AnimatePresence>
    );
};

export default AddButtonLabel;
