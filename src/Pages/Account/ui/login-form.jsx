import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth, useSubmit, useTurnstile } from "@shared/lib";
import { Input, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Field from "@shared/ui/Field";
import Notice from "@shared/ui/Notice";
import PasswordInput from "@shared/ui/PasswordInput";

import { getAuthError } from "../lib/auth-error";
import GoogleButton from "./google-button";
import Styled from "./styled";

const LoginForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: "", password: "" });
    const [state, run] = useSubmit();
    const captcha = useTurnstile("login");

    const handleOnSubmit = (event) => {
        event.preventDefault();
        run(() => login({ ...form, turnstile_token: captcha.token })).then(captcha.refresh);
    };

    const handleOnFieldChange = (key) => (event) => {
        setForm({ ...form, [key]: event.target.value });
    };

    return (
        <Stack $gap={20}>
            <form onSubmit={handleOnSubmit}>
                <Stack $gap={18}>
                    {state.error && <Notice tone="error">{getAuthError(t, state.error, "login")}</Notice>}
                    <Field label={t("account.email")}>
                        {(fieldProps) => (
                            <Input
                                {...fieldProps}
                                type="email"
                                autoComplete="email"
                                required
                                value={form.email}
                                onChange={handleOnFieldChange("email")}
                            />
                        )}
                    </Field>
                    <Field label={t("account.password")}>
                        {(fieldProps) => (
                            <PasswordInput
                                {...fieldProps}
                                autoComplete="current-password"
                                required
                                value={form.password}
                                onChange={handleOnFieldChange("password")}
                            />
                        )}
                    </Field>
                    {captcha.widget}
                    <Button type="submit" $block disabled={state.busy || !captcha.ready}>
                        {t("account.submitLogin")}
                    </Button>
                </Stack>
            </form>
            <Styled.SwitchButton $variant="ghost" $size="s" onClick={() => onSwitch("reset")}>
                {t("account.forgot")}
            </Styled.SwitchButton>
            <Styled.Divider>{t("account.or")}</Styled.Divider>
            <GoogleButton />
            <Styled.Switch>
                {t("account.noAccount")}{" "}
                <button type="button" onClick={() => onSwitch("register")}>
                    {t("account.register")}
                </button>
            </Styled.Switch>
        </Stack>
    );
};

export default LoginForm;
