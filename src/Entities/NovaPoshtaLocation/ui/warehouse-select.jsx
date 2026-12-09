import { useTranslation } from "react-i18next";

import { Hint } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";
import Select from "@shared/ui/Select";

import { LOCATION_TYPE } from "../config";

const WarehouseSelect = ({ fieldProps, locationType, query, warehouses, value, onChange }) => {
    const { t } = useTranslation();
    const isPostomat = locationType === LOCATION_TYPE.POSTOMAT;

    if (query.isLoading) {
        return <Hint>{t("checkout.np.searching")}</Hint>;
    }

    if (query.error) {
        return (
            <Notice tone="error">
                {t("checkout.np.loadError")}{" "}
                <Button $variant="ghost" $size="s" onClick={query.retry}>
                    {t("commerce.retry")}
                </Button>
            </Notice>
        );
    }

    if (warehouses.length === 0) {
        return <Hint>{t("checkout.np.noWarehouses")}</Hint>;
    }

    const handleOnChange = (event) => {
        onChange(event.target.value);
    };

    return (
        <Select {...fieldProps} value={value} onChange={handleOnChange}>
            <option value="">
                {isPostomat ? t("checkout.np.postomatPlaceholder") : t("checkout.np.warehousePlaceholder")}
            </option>
            {warehouses.map((warehouse) => (
                <option key={warehouse.ref} value={warehouse.ref}>
                    {warehouse.description}
                </option>
            ))}
        </Select>
    );
};

export default WarehouseSelect;
