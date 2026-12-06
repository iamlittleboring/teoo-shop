import { Minus, Plus, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import styled from "styled-components";

import { useCart } from "../lib/cart";
import { formatDate } from "../lib/format";
import { Button, IconButton } from "../ui/Button";
import { EmptyState, Notice, Price } from "../ui/feedback";
import { Drawer } from "./Drawer";

const List = styled.ul`
    list-style: none;
    margin: 0;
    padding: 8px 24px;
`;

const Item = styled(motion.li)`
    display: grid;
    grid-template-columns: 88px 1fr;
    gap: 16px;
    padding: 18px 0;
    & + & {
        border-top: 1px solid ${({ theme }) => theme.color.line};
    }
`;

const Thumb = styled(Link)`
    aspect-ratio: 4 / 5;
    background: ${({ theme }) => theme.color.photo};
    overflow: hidden;
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

const Meta = styled.div`
    display: grid;
    gap: 6px;
    align-content: start;
    font-size: 0.9375rem;
    strong {
        font-weight: 540;
    }
    small {
        color: ${({ theme }) => theme.color.muted};
        font-size: 0.8125rem;
    }
`;

const Controls = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 6px;
`;

const Stepper = styled.div`
    display: inline-flex;
    align-items: center;
    border: 1px solid ${({ theme }) => theme.color.line};
    span {
        min-width: 32px;
        text-align: center;
        font-variant-numeric: tabular-nums;
    }
    button {
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border: 0;
        background: transparent;
        &:disabled {
            opacity: 0.4;
        }
    }
`;

const Foot = styled.div`
    display: grid;
    gap: 14px;
    padding: 20px 24px 24px;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    p {
        font-size: 0.8125rem;
        color: ${({ theme }) => theme.color.muted};
    }
`;

const Total = styled.div`
    display: flex;
    justify-content: space-between;
    font-size: 1.0625rem;
    font-weight: 560;
`;

const CartLines = ({ compact = false }) => {
    const { t, i18n } = useTranslation();
    const { items, setQuantity, removeItem, isUpdating, currency, close } = useCart();
    const safe = (fn) => () => fn().catch(() => {});
    return (
        <List>
            <AnimatePresence initial={false}>
                {items.map((item) => (
                    <Item key={item.id} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.35 }}>
                        <Thumb to={item.productHandle || item.productId ? `/product/${item.productHandle || item.productId}` : "/shop"} onClick={close} tabIndex={-1}>
                            {item.image && <img src={item.image} alt="" />}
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
                                        <button
                                            type="button"
                                            aria-label={t("cart.decrease")}
                                            disabled={isUpdating}
                                            onClick={safe(() => setQuantity(item.id, item.quantity - 1))}
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <span aria-live="polite">{item.quantity}</span>
                                        <button
                                            type="button"
                                            aria-label={t("cart.increase")}
                                            disabled={isUpdating}
                                            onClick={safe(() => setQuantity(item.id, item.quantity + 1))}
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </Stepper>
                                    <IconButton aria-label={t("cart.remove")} disabled={isUpdating} onClick={safe(() => removeItem(item.id))}>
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
                <div style={{ padding: "0 24px" }}>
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
                </div>
            )}
        </Drawer>
    );
};

export { CartDrawer, CartLines };
