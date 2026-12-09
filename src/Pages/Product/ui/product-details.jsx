import { useTranslation } from "react-i18next";

import SizeChart from "./size-chart";
import Styled from "./styled";

const ProductDetails = ({ product }) => {
    const { t } = useTranslation();

    return (
        <Styled.Details>
            {product.description && (
                <details open>
                    <summary>{t("product.description")}</summary>
                    <p>{product.description}</p>
                </details>
            )}
            {product.sizeChart.length > 1 && (
                <details>
                    <summary>{t("product.sizeChart")}</summary>
                    <SizeChart rows={product.sizeChart} />
                </details>
            )}
            <details>
                <summary>{t("product.delivery")}</summary>
                <p>{t("product.deliveryText")}</p>
            </details>
            <details>
                <summary>{t("product.returns")}</summary>
                <p>
                    {t("product.returnsText")} <Styled.ReturnsLink to="/returns">{t("footer.returns")}</Styled.ReturnsLink>
                </p>
            </details>
        </Styled.Details>
    );
};

export default ProductDetails;
