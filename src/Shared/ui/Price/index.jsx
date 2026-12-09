import { useTranslation } from "react-i18next";

import { formatPrice } from "@shared/lib/format-price";
import { Hidden } from "@shared/styles";

import Styled from "./styled";

const Price = ({ amount, original, currency = "uah" }) => {
    const { t, i18n } = useTranslation();
    const isOnSale = Boolean(original);

    return (
        <Styled.Box $sale={isOnSale}>
            {isOnSale && <Hidden>{t("product.priceNow")} </Hidden>}
            <ins>{formatPrice(amount, i18n.language, currency)}</ins>
            {isOnSale && (
                <s>
                    <Hidden>{t("product.priceWas")} </Hidden>
                    {formatPrice(original, i18n.language, currency)}
                </s>
            )}
        </Styled.Box>
    );
};

export default Price;
