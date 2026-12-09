import { useTranslation } from "react-i18next";

import { LOCATION_TYPE, NovaPoshtaLocation } from "@entities/NovaPoshtaLocation";
import { useCart } from "@shared/lib";
import { Skeleton, Small, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Choice from "@shared/ui/Choice";
import Notice from "@shared/ui/Notice";
import Price from "@shared/ui/Price";

import { getLocationType } from "../lib/shipping";
import Styled from "./styled";

const ShippingOptions = ({ options, optionId, onOptionChange, pickedBranch, favorite, onLocationSelect, courierNote, onCourierNoteChange }) => {
    const { t } = useTranslation();
    const { currency } = useCart();

    if (!options) {
        return (
            <Stack $gap={10}>
                <Skeleton $h="64px" />
                <Skeleton $h="64px" />
            </Stack>
        );
    }

    if (options.length === 0) {
        return <Notice tone="error">{t("checkout.errors.noShipping")}</Notice>;
    }

    // A branch chosen before is given back to the picker; the favourite branch fills the branch option.
    const getDefaultLocation = (locationType) => {
        if (locationType !== LOCATION_TYPE.COURIER && pickedBranch) {
            return pickedBranch;
        }

        if (locationType === LOCATION_TYPE.WAREHOUSE) {
            return favorite;
        }

        return null;
    };

    return (
        <Stack $gap={10} role="radiogroup" aria-label={t("checkout.carriers.novaPoshta")}>
            <Small>{t("checkout.carriers.novaPoshta")}</Small>
            {options.map((option) => {
                const locationType = getLocationType(option);
                const amount = option.calculated_price?.calculated_amount ?? option.amount;
                const aside = amount ? <Price amount={amount} currency={currency} /> : t("checkout.free");

                return (
                    <Choice
                        key={option.id}
                        name="shipping"
                        value={option.id}
                        checked={option.id === optionId}
                        onChange={() => onOptionChange(option.id)}
                        title={option.name}
                        aside={aside}
                    >
                        {locationType && (
                            <NovaPoshtaLocation
                                key={option.id}
                                locationType={locationType}
                                defaultLocation={getDefaultLocation(locationType)}
                                onSelect={onLocationSelect}
                                note={courierNote}
                                onNoteChange={onCourierNoteChange}
                            />
                        )}
                    </Choice>
                );
            })}
        </Stack>
    );
};

const ShippingForm = ({ isBusy, isReady, onSubmit, onBack, ...optionsProps }) => {
    const { t } = useTranslation();

    return (
        <form onSubmit={onSubmit}>
            <Stack $gap={22}>
                <ShippingOptions {...optionsProps} />
                <Styled.StepActions>
                    <Button type="submit" disabled={isBusy || !isReady}>
                        {t("checkout.continue")}
                    </Button>
                    <Button $variant="outline" onClick={onBack}>
                        {t("checkout.back")}
                    </Button>
                </Styled.StepActions>
            </Stack>
        </form>
    );
};

export default ShippingForm;
