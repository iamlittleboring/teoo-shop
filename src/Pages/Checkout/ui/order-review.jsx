import { useTranslation } from "react-i18next";

import { useCart } from "@shared/lib";
import { Small, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";
import PreorderNotice from "@shared/ui/PreorderNotice";

import { MONO_PROVIDER } from "../config";
import Styled from "./styled";

const OrderReview = ({ contact, shippingName, shippingData, locationText, providerId, providerName, isBusy, onPlaceOrder, onBack }) => {
    const { t } = useTranslation();
    const { items, preordersLoading, preordersError } = useCart();
    const preorderItems = items.filter((item) => item.preorder);

    let placeLabel = t("checkout.placeOrder");

    if (isBusy) {
        placeLabel = t("checkout.placing");
    } else if (providerId === MONO_PROVIDER) {
        placeLabel = t("checkout.payAndPlace");
    }

    return (
        <Stack $gap={24}>
            <Styled.Recap>
                <div>
                    <dt>{t("checkout.reviewContact")}</dt>
                    <dd>
                        {contact.first_name} {contact.last_name}
                        <br />
                        {contact.email}
                        <br />
                        {contact.phone}
                    </dd>
                </div>
                <div>
                    <dt>{t("checkout.reviewShipping")}</dt>
                    <dd>
                        {shippingName}
                        {locationText && (
                            <>
                                <br />
                                {shippingData.npCityName && `${shippingData.npCityName}, `}
                                {locationText}
                            </>
                        )}
                    </dd>
                </div>
                <div>
                    <dt>{t("checkout.reviewPayment")}</dt>
                    <dd>{providerName}</dd>
                </div>
            </Styled.Recap>
            {preorderItems.map((item) => (
                <PreorderNotice key={item.id} preorder={item.preorder} />
            ))}
            {preordersError && <Notice tone="error">{t("commerce.availabilityError")}</Notice>}
            <Small as="p">
                {t("checkout.terms")} <Styled.TermsLink to="/terms">{t("footer.terms")}</Styled.TermsLink>
            </Small>
            <Styled.WrapActions>
                <Button onClick={onPlaceOrder} disabled={isBusy || preordersLoading || preordersError}>
                    {placeLabel}
                </Button>
                <Button $variant="outline" onClick={onBack} disabled={isBusy}>
                    {t("checkout.back")}
                </Button>
            </Styled.WrapActions>
        </Stack>
    );
};

export default OrderReview;
