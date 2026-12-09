import { useTranslation } from "react-i18next";

import { Input } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Checkbox from "@shared/ui/Checkbox";
import Drawer from "@shared/ui/Drawer";
import Field from "@shared/ui/Field";
import Select from "@shared/ui/Select";

import SortOptions from "./sort-options";
import Styled from "./styled";

const RESET_PATCH = { min: "", max: "", stock: "", collection: "", type: "", size: "", sort: "" };

const FiltersDrawer = ({ open, onClose, filters, onUpdate, onSortChange }) => {
    const { t } = useTranslation();

    // Applied when the field is left or Enter is pressed, not on every digit; the key on the field refills it after a reset.
    const getPriceInputProps = (key) => ({
        key: `${key}-${filters[key]}`,
        defaultValue: filters[key],
        onBlur: (event) => {
            if (event.target.value !== filters[key]) {
                onUpdate({ [key]: event.target.value });
            }
        },
        onKeyDown: (event) => {
            if (event.key === "Enter") {
                event.currentTarget.blur();
            }
        },
    });

    const handleOnStockChange = (event) => {
        onUpdate({ stock: event.target.checked ? "1" : "" });
    };

    const footer = (
        <Styled.FilterFoot>
            <Button $variant="outline" onClick={() => onUpdate(RESET_PATCH)}>
                {t("catalog.reset")}
            </Button>
            <Button onClick={onClose}>{t("catalog.apply")}</Button>
        </Styled.FilterFoot>
    );

    const { key: minKey, ...minProps } = getPriceInputProps("min");
    const { key: maxKey, ...maxProps } = getPriceInputProps("max");

    return (
        <Drawer open={open} onClose={onClose} title={t("catalog.filters")} footer={footer}>
            <Styled.FilterBody $gap={28}>
                <Field label={t("catalog.sort")}>
                    {(fieldProps) => (
                        <Select {...fieldProps} value={filters.sort} onChange={onSortChange}>
                            <SortOptions />
                        </Select>
                    )}
                </Field>
                <div>
                    <Styled.FilterLabel>{t("catalog.price")}</Styled.FilterLabel>
                    <Styled.PriceRange>
                        <Input
                            key={minKey}
                            type="number"
                            min="0"
                            inputMode="numeric"
                            placeholder={t("catalog.priceFrom")}
                            aria-label={t("catalog.priceFrom")}
                            {...minProps}
                        />
                        <Input
                            key={maxKey}
                            type="number"
                            min="0"
                            inputMode="numeric"
                            placeholder={t("catalog.priceTo")}
                            aria-label={t("catalog.priceTo")}
                            {...maxProps}
                        />
                    </Styled.PriceRange>
                </div>
                <Checkbox label={t("catalog.inStock")} checked={filters.stock} onChange={handleOnStockChange} />
            </Styled.FilterBody>
        </Drawer>
    );
};

export default FiltersDrawer;
