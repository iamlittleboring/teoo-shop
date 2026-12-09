import { useTranslation } from "react-i18next";

import { Skeleton, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Choice from "@shared/ui/Choice";

import { PROVIDER_KEYS } from "../config";
import Styled from "./styled";

const PaymentForm = ({ providers, providerId, onProviderChange, getProviderName, onSubmit, onBack }) => {
    const { t } = useTranslation();

    const getProviderHint = (id) => {
        if (!PROVIDER_KEYS[id]) {
            return undefined;
        }

        return t(`checkout.providerHints.${PROVIDER_KEYS[id]}`, { defaultValue: "" });
    };

    const handleOnSubmit = (event) => {
        event.preventDefault();

        if (providerId) {
            onSubmit();
        }
    };

    return (
        <form onSubmit={handleOnSubmit}>
            <Stack $gap={10} role="radiogroup" aria-label={t("checkout.steps.payment")}>
                {providers ? (
                    providers.map((provider) => (
                        <Choice
                            key={provider.id}
                            name="payment"
                            value={provider.id}
                            checked={provider.id === providerId}
                            onChange={() => onProviderChange(provider.id)}
                            title={getProviderName(provider.id)}
                            detail={getProviderHint(provider.id)}
                        />
                    ))
                ) : (
                    <>
                        <Skeleton $h="64px" />
                        <Skeleton $h="64px" />
                    </>
                )}
                <Styled.StepActionsSpaced>
                    <Button type="submit" disabled={!providerId}>
                        {t("checkout.continue")}
                    </Button>
                    <Button $variant="outline" onClick={onBack}>
                        {t("checkout.back")}
                    </Button>
                </Styled.StepActionsSpaced>
            </Stack>
        </form>
    );
};

export default PaymentForm;
