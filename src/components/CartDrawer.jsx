import { Minus, Plus, X } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useCart } from "../lib/cart";
import { formatDate } from "../lib/format";
import { Button, IconButton } from "../ui/Button";
import { EmptyState, Notice, Price } from "../ui/feedback";
import { Drawer } from "./Drawer";

import { List, Item, Thumb, Meta, Controls, Stepper, Foot, Total, NoticeWrap } from "./CartDrawer.styled";

const CartLines = ({ compact = false }) => {
    const { t, i18n } = useTranslation();
    const { items, setQuantity, removeItem, isUpdating, currency, close } = useCart();
    // aria-disabled instead of disabled: a disabled button would drop the keyboard focus.
    const control = (item, label, fn) => ({
        "aria-label": `${label}: ${item.name}${item.optionsLabel ? `, ${item.optionsLabel}` : ""}`,
        "aria-disabled": isUpdating,
        onClick: (e) => {
            if (isUpdating) return;
            const dialog = e.currentTarget.closest("[role=dialog]");
            fn()
                .then(() => document.activeElement === document.body && dialog?.focus())
                .catch(() => {});
        },
    });
    return (
        <List>
            <AnimatePresence initial={false}>
                {items.map((item) => (
                    <Item key={item.id} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.35 }}>
                        <Thumb to={item.productHandle || item.productId ? `/product/${item.productHandle || item.productId}` : "/shop"} onClick={close} aria-label={item.name}>
                            {item.image && <img src={item.image} alt="" loading="lazy" />}
                        </Thumb>
                        <Meta>
                            <strong>{item.name}</strong>
                            {item.optionsLabel && <small>{item.optionsLabel}</small>}
                            {item.preorder && (
                                <small>
                                    {t("commerce.preorder")}.{" "}
                                    {t("commerce.shipsOn", { date: formatDate(item.preorder.available_date, i18n.language) })}
                                </small>
                            )}
                            <Price amount={item.price * item.quantity} currency={currency} />
                            {!compact && (
                                <Controls>
                                    <Stepper>
                                        <button type="button" {...control(item, t("cart.decrease"), () => setQuantity(item.id, item.quantity - 1))}>
                                            <Minus size={14} />
                                        </button>
                                        <span aria-live="polite">{item.quantity}</span>
                                        <button type="button" {...control(item, t("cart.increase"), () => setQuantity(item.id, item.quantity + 1))}>
                                            <Plus size={14} />
                                        </button>
                                    </Stepper>
                                    <IconButton {...control(item, t("cart.remove"), () => removeItem(item.id))}>
                                        <X size={16} />
                                    </IconButton>
                                </Controls>
                            )}
                            {compact && <small>× {item.quantity}</small>}
                        </Meta>
                    </Item>
                ))}
            </AnimatePresence>
        </List>
    );
};

const CartDrawer = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { isOpen, close, items, subtotal, currency, error } = useCart();

    const footer = items.length > 0 && (
        <Foot>
            {error && <Notice tone="error">{t(error)}</Notice>}
            <Total>
                <span>{t("cart.subtotal")}</span>
                <Price amount={subtotal} currency={currency} />
            </Total>
            <p>{t("cart.note")}</p>
            <Button
                $block
                onClick={() => {
                    close();
                    navigate("/checkout");
                }}
            >
                {t("cart.checkout")}
            </Button>
        </Foot>
    );

    return (
        <Drawer open={isOpen} onClose={close} title={t("cart.title")} footer={footer}>
            {items.length ? (
                <CartLines />
            ) : (
                <NoticeWrap>
                    {error && <Notice tone="error">{t(error)}</Notice>}
                    <EmptyState
                        title={t("cart.empty")}
                        text={t("cart.emptyText")}
                        action={
                            <Button
                                $variant="outline"
                                onClick={() => {
                                    close();
                                    navigate("/shop");
                                }}
                            >
                                {t("checkout.emptyCartCta")}
                            </Button>
                        }
                    />
                </NoticeWrap>
            )}
        </Drawer>
    );
};

export { CartDrawer, CartLines };
