import { SignOut } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth, useCart, useSubmit } from "@shared/lib";
import { Muted, Stack, Title } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Notice from "@shared/ui/Notice";

import Styled from "./styled";

const SecurityTab = () => {
    const { t } = useTranslation();
    const { deleteAccount, logout } = useAuth();
    const { reset } = useCart();
    const [isConfirming, setIsConfirming] = useState(false);
    const [state, run] = useSubmit();

    const handleOnLogout = () => {
        logout().finally(reset);
    };

    const handleOnDelete = () => {
        run(async () => {
            await deleteAccount();
            reset();
        });
    };

    return (
        <Styled.Narrow $gap={32}>
            <div>
                <Button $variant="outline" onClick={handleOnLogout}>
                    <SignOut size={18} /> {t("account.logout")}
                </Button>
            </div>
            <Stack $gap={14}>
                <Title>{t("account.delete.title")}</Title>
                <Muted>{t("account.delete.text")}</Muted>
                {state.error && <Notice tone="error">{t("account.delete.error")}</Notice>}
                {isConfirming ? (
                    <Styled.WrapActions>
                        <Button $variant="danger" disabled={state.busy} onClick={handleOnDelete}>
                            {t("account.delete.confirm")}
                        </Button>
                        <Button $variant="outline" onClick={() => setIsConfirming(false)}>
                            {t("account.delete.cancel")}
                        </Button>
                    </Styled.WrapActions>
                ) : (
                    <div>
                        <Button $variant="danger" onClick={() => setIsConfirming(true)}>
                            {t("account.delete.submit")}
                        </Button>
                    </div>
                )}
            </Stack>
        </Styled.Narrow>
    );
};

export default SecurityTab;
