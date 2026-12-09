import { useState } from "react";
import { useTranslation } from "react-i18next";

import { LOCATION_TYPE, NovaPoshtaLocation } from "@entities/NovaPoshtaLocation";
import { useAuth, useSubmit } from "@shared/lib";
import { Stack, Title } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";

import Styled from "./styled";

const DeliveryTab = () => {
    const { t } = useTranslation();
    const { customer, updateProfile } = useAuth();
    const saved = customer.metadata?.favoriteWarehouse;
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState(null);
    const [state, run] = useSubmit();

    const saveFavorite = (favoriteWarehouse) => updateProfile({ metadata: { favoriteWarehouse } });

    const handleOnSubmit = (event) => {
        event.preventDefault();

        if (!draft?.npWarehouseRef) {
            return;
        }

        run(async () => {
            await saveFavorite({
                cityRef: draft.npCityRef,
                cityName: draft.npCityName,
                warehouseRef: draft.npWarehouseRef,
                warehouseDescription: draft.npWarehouseDescription,
            });
            setIsEditing(false);
        });
    };

    const handleOnEdit = () => {
        setDraft(null);
        setIsEditing(true);
    };

    return (
        <Styled.Narrow $gap={20}>
            <div>
                <Title>{t("account.favorite.title")}</Title>
                <Styled.Note>{t("account.favorite.text")}</Styled.Note>
            </div>
            {state.error && <Notice tone="error">{t("account.favorite.error")}</Notice>}
            {isEditing ? (
                <form onSubmit={handleOnSubmit}>
                    <Stack $gap={18}>
                        <NovaPoshtaLocation locationType={LOCATION_TYPE.WAREHOUSE} onSelect={setDraft} />
                        <Styled.Actions>
                            <Button type="submit" disabled={!draft?.npWarehouseRef || state.busy}>
                                {t("account.favorite.save")}
                            </Button>
                            <Button $variant="outline" onClick={() => setIsEditing(false)}>
                                {t("account.favorite.cancel")}
                            </Button>
                        </Styled.Actions>
                    </Stack>
                </form>
            ) : (
                <>
                    <Notice>{saved ? `${saved.cityName}, ${saved.warehouseDescription}` : t("account.favorite.none")}</Notice>
                    <Styled.Actions>
                        <Button $variant="outline" onClick={handleOnEdit}>
                            {saved ? t("account.favorite.change") : t("account.favorite.add")}
                        </Button>
                        {saved && (
                            <Button $variant="ghost" onClick={() => run(() => saveFavorite(null))}>
                                {t("account.favorite.remove")}
                            </Button>
                        )}
                    </Styled.Actions>
                </>
            )}
        </Styled.Narrow>
    );
};

export default DeliveryTab;
