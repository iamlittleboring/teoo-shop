import { useTranslation } from "react-i18next";

import { isColorOption } from "@entities/ProductCard";
import { Hidden } from "@shared/styles";

import { isOptionAvailable } from "../lib/variant-selection";
import Styled from "./styled";

const OptionPicker = ({ product, selected, onSelect }) => {
    const { t } = useTranslation();
    const options = product.options.filter((option) => option.values.length > 0);

    return options.map((option) => (
        <Styled.OptionGroup key={option.id}>
            <legend>
                {option.title}
                {selected[option.title] && <span>: {selected[option.title]}</span>}
            </legend>
            <Styled.Values>
                {option.values.map((value) => {
                    const isActive = selected[option.title] === value;
                    const isAvailable = isOptionAvailable(product, selected, option.title, value);

                    return (
                        <Styled.Value
                            key={value}
                            type="button"
                            aria-pressed={isActive}
                            $active={isActive}
                            $muted={!isAvailable}
                            title={isColorOption(option.title) ? value : undefined}
                            onClick={() => onSelect(option.title, value)}
                        >
                            {value}
                            {!isAvailable && <Hidden>, {t("product.outOfStock")}</Hidden>}
                        </Styled.Value>
                    );
                })}
            </Styled.Values>
        </Styled.OptionGroup>
    ));
};

export default OptionPicker;
