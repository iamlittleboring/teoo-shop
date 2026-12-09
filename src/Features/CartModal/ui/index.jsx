import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useCart } from "@shared/lib";
import { Button } from "@shared/ui/Button";
import Drawer from "@shared/ui/Drawer";
import EmptyState from "@shared/ui/EmptyState";
import Notice from "@shared/ui/Notice";
import Price from "@shared/ui/Price";

import CartLines from "./cart-lines";
import Styled from "./styled";

const CartModal = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { isOpen, close, items, subtotal, currency, error } = useCart();
    const hasItems = items.length > 0;

    const handleOnCheckout = () => {
        close();
        navigate("/checkout");
    };

    const handleOnShop = () => {
        close();
        navigate("/shop");
    };

    const errorNotice = error ? <Notice tone="error">{t(error)}</Notice> : null;

    const footer = hasItems ? (
        <Styled.Foot>
            {errorNotice}
            <Styled.Total>
                <span>{t("cart.subtotal")}</span>
                <Price amount={subtotal} currency={currency} />
            </Styled.Total>
            <p>{t("cart.note")}</p>
            <Button $block onClick={handleOnCheckout}>
                {t("cart.checkout")}
            </Button>
        </Styled.Foot>
    ) : null;

    return (
        <Drawer open={isOpen} onClose={close} title={t("cart.title")} footer={footer}>
            {hasItems ? (
                <CartLines />
            ) : (
                <Styled.NoticeWrap>
                    {errorNotice}
                    <EmptyState
                        title={t("cart.empty")}
                        text={t("cart.emptyText")}
                        action={
                            <Button $variant="outline" onClick={handleOnShop}>
                                {t("checkout.emptyCartCta")}
                            </Button>
                        }
                    />
                </Styled.NoticeWrap>
            )}
        </Drawer>
    );
};

export default CartModal;
