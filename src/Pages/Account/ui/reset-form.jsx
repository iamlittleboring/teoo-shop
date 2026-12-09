import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useSubmit, useTurnstile } from "@shared/lib";
import { Input, Muted, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Field from "@shared/ui/Field";
import Notice from "@shared/ui/Notice";

import { requestPasswordReset } from "../api";
import Styled from "./styled";

const ResetForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const [state, run] = useSubmit();
    const captcha = useTurnstile("reset_password");

    const handleOnSubmit = (event) => {
        event.preventDefault();
        run(() => requestPasswordReset(email.trim(), captcha.token)).then(captcha.refresh);
    };

    return (
        <form onSubmit={handleOnSubmit}>
            <Stack $gap={18}>
                <Muted>{t("account.reset.text")}</Muted>
                {state.ok && <Notice tone="success">{t("account.reset.sent")}</Notice>}
                {state.error && <Notice tone="error">{t("account.errors.generic")}</Notice>}
                <Field label={t("account.email")}>
                    {(fieldProps) => (
                        <Input
                            {...fieldProps}
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    )}
                </Field>
                {captcha.widget}
                <Button type="submit" $block disabled={state.busy || !captcha.ready}>
                    {t("account.reset.submit")}
                </Button>
                <Styled.SwitchButton $variant="ghost" $size="s" onClick={() => onSwitch("login")}>
                    {t("account.reset.back")}
                </Styled.SwitchButton>
            </Stack>
        </form>
    );
};

export default ResetForm;
