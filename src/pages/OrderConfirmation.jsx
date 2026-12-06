import { Check } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";

import { trackPurchase } from "../lib/analytics";
import { useAuth } from "../lib/auth";
import { readAmount } from "../lib/format";
import { Button } from "../ui/Button";
import { Price } from "../ui/feedback";
import { Container, Display, Muted, Small, Stack } from "../ui/layout";
import { MaskLines, Page, Reveal } from "../ui/motion";
import { Seo } from "../lib/seo";

const Wrap = styled(Container)`
    display: grid;
    gap: 48px;
    padding-top: 56px;
    max-width: 880px;
`;

const Mark = styled(motion.div)`
    width: 64px;
    height: 64px;
    display: grid;
    place-items: center;
    border-radius: 999px;
    background: ${({ theme }) => theme.color.accent};
    color: ${({ theme }) => theme.color.accentText};
`;

const Items = styled.ul`
    list-style: none;
    margin: 0;
    padding: 0;
    border-top: 1px solid ${({ theme }) => theme.color.line};
    li {
        display: grid;
        grid-template-columns: 64px 1fr auto;
        gap: 16px;
        align-items: center;
        padding: 16px 0;
        border-bottom: 1px solid ${({ theme }) => theme.color.line};
    }
    img,
    span[data-ph] {
        width: 64px;
        aspect-ratio: 4 / 5;
        object-fit: cover;
        background: ${({ theme }) => theme.color.photo};
    }
`;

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
                    <Display as="h1" style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.4rem)" }}>
                        <MaskLines lines={[t("confirmation.title")]} delay={0.2} />
                    </Display>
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
                                    <Price amount={readAmount(i.unit_price) * readAmount(i.quantity)} currency={order.currency_code} />
                                </li>
                            ))}
                        </Items>
                        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 16, fontWeight: 600, fontSize: "1.125rem" }}>
                            <span>{t("checkout.total")}</span>
                            <Price amount={order.total} currency={order.currency_code} />
                        </div>
                    </Reveal>
                )}

                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <Button as={Link} to="/shop">
                        {t("confirmation.continue")}
                    </Button>
                    {isAuthenticated && (
                        <Button as={Link} to="/account?tab=orders" $variant="outline">
                            {t("confirmation.account")}
                        </Button>
                    )}
                </div>
            </Wrap>
        </Page>
    );
};

export default OrderConfirmationPage;
