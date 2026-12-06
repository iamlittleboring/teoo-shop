import { Check } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

import { trackPurchase } from "../lib/analytics";
import { useAuth } from "../lib/auth";
import { Button } from "../ui/Button";
import { Price } from "../ui/feedback";
import { Muted, Small, Stack } from "../ui/layout";
import { MaskLines, Page, Reveal } from "../ui/motion";
import { Seo } from "../lib/seo";

import { Wrap, Mark, Items, ConfirmTitle, TotalRow, ConfirmActions } from "./OrderConfirmation.styled";

const OrderConfirmationPage = () => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const { isAuthenticated } = useAuth();
    const order = useLocation().state?.order;
    useEffect(() => trackPurchase(order), [order]);

    return (
        <Page>
            <Seo title={t("confirmation.title")} noindex />
            <Wrap>
                <Stack $gap={24}>
                    <Mark initial={reduce ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}>
                        <Check size={30} weight="bold" />
                    </Mark>
                    <ConfirmTitle as="h1">
                        <MaskLines lines={[t("confirmation.title")]} delay={0.2} />
                    </ConfirmTitle>
                    <Reveal delay={0.4} y={12}>
                        <Stack $gap={8}>
                            {order?.display_id && <strong>{t("confirmation.number", { id: order.display_id })}</strong>}
                            <Muted>{order?.email ? t("confirmation.text", { email: order.email }) : t("confirmation.missing")}</Muted>
                        </Stack>
                    </Reveal>
                </Stack>

                {order?.items?.length > 0 && (
                    <Reveal delay={0.5}>
                        <Items>
                            {order.items.map((i) => (
                                <li key={i.id}>
                                    {i.thumbnail ? <img src={i.thumbnail} alt="" /> : <span data-ph />}
                                    <div>
                                        <div>{i.product_title || i.title}</div>
                                        <Small>
                                            {i.variant_title} × {i.quantity}
                                        </Small>
                                    </div>
                                    <Price amount={i.unit_price * i.quantity} currency={order.currency_code} />
                                </li>
                            ))}
                        </Items>
                        <TotalRow>
                            <span>{t("checkout.total")}</span>
                            <Price amount={order.total} currency={order.currency_code} />
                        </TotalRow>
                    </Reveal>
                )}

                <ConfirmActions>
                    <Button as={Link} to="/shop">
                        {t("confirmation.continue")}
                    </Button>
                    {isAuthenticated && (
                        <Button as={Link} to="/account?tab=orders" $variant="outline">
                            {t("confirmation.account")}
                        </Button>
                    )}
                </ConfirmActions>
            </Wrap>
        </Page>
    );
};

export default OrderConfirmationPage;
