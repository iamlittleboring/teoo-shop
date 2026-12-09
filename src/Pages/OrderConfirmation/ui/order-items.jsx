import { useTranslation } from "react-i18next";

import { Small } from "@shared/styles";
import Price from "@shared/ui/Price";

import Styled from "./styled";

const OrderItems = ({ order }) => {
    const { t } = useTranslation();

    return (
        <>
            <Styled.Items>
                {order.items.map((item) => (
                    <li key={item.id}>
                        {item.thumbnail ? <img src={item.thumbnail} alt="" /> : <span data-ph />}
                        <div>
                            <div>{item.product_title || item.title}</div>
                            <Small>
                                {item.variant_title} × {item.quantity}
                            </Small>
                        </div>
                        <Price amount={item.unit_price * item.quantity} currency={order.currency_code} />
                    </li>
                ))}
            </Styled.Items>
            <Styled.TotalRow>
                <span>{t("checkout.total")}</span>
                <Price amount={order.total} currency={order.currency_code} />
            </Styled.TotalRow>
        </>
    );
};

export default OrderItems;
