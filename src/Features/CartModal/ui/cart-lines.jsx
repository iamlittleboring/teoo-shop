import { Minus, Plus, X } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";

import { formatDate, useCart } from "@shared/lib";
import { IconButton } from "@shared/ui/Button";
import Price from "@shared/ui/Price";

import Styled from "./styled";

const getItemLink = (item) => {
    const slug = item.productHandle || item.productId;

    if (!slug) {
        return "/shop";
    }

    return `/product/${slug}`;
};

const CartLines = ({ compact = false }) => {
    const { t, i18n } = useTranslation();
    const { items, setQuantity, removeItem, isUpdating, currency, close } = useCart();

    // aria-disabled instead of disabled: a disabled button would drop the keyboard focus.
    const getControlProps = (item, label, action) => {
        const options = item.optionsLabel ? `, ${item.optionsLabel}` : "";

        const handleOnClick = (event) => {
            if (isUpdating) {
                return;
            }

            const dialog = event.currentTarget.closest("[role=dialog]");

            action()
                .then(() => {
                    if (document.activeElement === document.body) {
                        dialog?.focus();
                    }
                })
                .catch(() => {});
        };

        return {
            "aria-label": `${label}: ${item.name}${options}`,
            "aria-disabled": isUpdating,
            onClick: handleOnClick,
        };
    };

    return (
        <Styled.List>
            <AnimatePresence initial={false}>
                {items.map((item) => (
                    <Styled.Item key={item.id} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.35 }}>
                        <Styled.Thumb to={getItemLink(item)} onClick={close} aria-label={item.name}>
                            {item.image && <img src={item.image} alt="" loading="lazy" />}
                        </Styled.Thumb>
                        <Styled.Meta>
                            <strong>{item.name}</strong>
                            {item.optionsLabel && <small>{item.optionsLabel}</small>}
                            {item.preorder && (
                                <small>
                                    {t("commerce.preorder")}.{" "}
                                    {t("commerce.shipsOn", {
                                        date: formatDate(item.preorder.available_date, i18n.language),
                                    })}
                                </small>
                            )}
                            <Price amount={item.price * item.quantity} currency={currency} />
                            {compact ? (
                                <small>× {item.quantity}</small>
                            ) : (
                                <Styled.Controls>
                                    <Styled.Stepper>
                                        <button
                                            type="button"
                                            {...getControlProps(item, t("cart.decrease"), () =>
                                                setQuantity(item.id, item.quantity - 1)
                                            )}
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span aria-live="polite">{item.quantity}</span>
                                        <button
                                            type="button"
                                            {...getControlProps(item, t("cart.increase"), () =>
                                                setQuantity(item.id, item.quantity + 1)
                                            )}
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </Styled.Stepper>
                                    <IconButton {...getControlProps(item, t("cart.remove"), () => removeItem(item.id))}>
                                        <X size={16} />
                                    </IconButton>
                                </Styled.Controls>
                            )}
                        </Styled.Meta>
                    </Styled.Item>
                ))}
            </AnimatePresence>
        </Styled.List>
    );
};

export default CartLines;
