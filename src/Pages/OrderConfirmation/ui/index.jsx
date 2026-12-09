import { Check } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";

import { trackPurchase, useAuth } from "@shared/lib";
import { Display, Muted, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import MaskLines from "@shared/ui/MaskLines";
import Page from "@shared/ui/Page";
import Reveal from "@shared/ui/Reveal";
import Seo from "@shared/ui/Seo";

import OrderItems from "./order-items";
import Styled from "./styled";

const MARK_SPRING = { type: "spring", stiffness: 260, damping: 18, delay: 0.1 };

const OrderConfirmationPage = () => {
    const { t } = useTranslation();
    const shouldReduceMotion = useReducedMotion();
    const { isAuthenticated } = useAuth();
    const location = useLocation();
    const order = location.state?.order;

    useEffect(() => {
        trackPurchase(order);
    }, [order]);

    const hasItems = order?.items?.length > 0;
    const text = order?.email ? t("confirmation.text", { email: order.email }) : t("confirmation.missing");

    return (
        <Page>
            <Seo title={t("confirmation.title")} noindex />
            <Styled.Box>
                <Stack $gap={24}>
                    <Styled.Mark
                        initial={shouldReduceMotion ? false : { scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={MARK_SPRING}
                    >
                        <Check size={30} weight="bold" />
                    </Styled.Mark>
                    <Display $size="clamp(2.4rem, 5.5vw, 4.4rem)">
                        <MaskLines lines={[t("confirmation.title")]} delay={0.2} />
                    </Display>
                    <Reveal delay={0.4} y={12}>
                        <Stack $gap={8}>
                            {order?.display_id && <strong>{t("confirmation.number", { id: order.display_id })}</strong>}
                            <Muted>{text}</Muted>
                        </Stack>
                    </Reveal>
                </Stack>

                {hasItems && (
                    <Reveal delay={0.5}>
                        <OrderItems order={order} />
                    </Reveal>
                )}

                <Styled.Actions>
                    <Button as={Link} to="/shop">
                        {t("confirmation.continue")}
                    </Button>
                    {isAuthenticated && (
                        <Button as={Link} to="/account?tab=orders" $variant="outline">
                            {t("confirmation.account")}
                        </Button>
                    )}
                </Styled.Actions>
            </Styled.Box>
        </Page>
    );
};

export default OrderConfirmationPage;
