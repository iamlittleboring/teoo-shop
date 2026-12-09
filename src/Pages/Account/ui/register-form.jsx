import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth, useSubmit, useTurnstile } from "@shared/lib";
import { Grid2, Input, Stack } from "@shared/styles";
import { Button } from "@shared/ui/Button";
import Checkbox from "@shared/ui/Checkbox";
import Field from "@shared/ui/Field";
import Notice from "@shared/ui/Notice";
import PasswordInput from "@shared/ui/PasswordInput";

import { getAuthError } from "../lib/auth-error";
import { getPasswordProblem } from "../lib/password-problem";
import GoogleButton from "./google-button";
import Styled from "./styled";

const INITIAL_FORM = { first_name: "", last_name: "", email: "", password: "", repeat: "", reminders: false };

const RegisterForm = ({ onSwitch }) => {
    const { t } = useTranslation();
    const { register } = useAuth();
    const [form, setForm] = useState(INITIAL_FORM);
    const [state, run, setState] = useSubmit();
    const captcha = useTurnstile("register");
    const problem = state.error?.local;

    const handleOnSubmit = (event) => {
        event.preventDefault();

        const passwordProblem = getPasswordProblem(form);

        if (passwordProblem) {
            setState({ busy: false, error: { local: passwordProblem }, ok: null });
            return;
        }

        run(() => register({ ...form, turnstile_token: captcha.token })).then(captcha.refresh);
    };

    const handleOnFieldChange = (key) => (event) => {
        setForm({ ...form, [key]: event.target.value });
    };

    return (
        <Stack $gap={20}>
            <form onSubmit={handleOnSubmit}>
                <Stack $gap={18}>
                    {state.error && !problem && <Notice tone="error">{getAuthError(t, state.error, "register")}</Notice>}
                    <Grid2>
                        <Field label={t("account.firstName")}>
                            {(fieldProps) => (
                                <Input
                                    {...fieldProps}
                                    autoComplete="given-name"
                                    value={form.first_name}
                                    onChange={handleOnFieldChange("first_name")}
                                />
                            )}
                        </Field>
                        <Field label={t("account.lastName")}>
                            {(fieldProps) => (
                                <Input
                                    {...fieldProps}
                                    autoComplete="family-name"
                                    value={form.last_name}
                                    onChange={handleOnFieldChange("last_name")}
                                />
                            )}
                        </Field>
                    </Grid2>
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
                    <Field
                        label={t("account.password")}
                        hint={t("account.errors.short")}
                        error={problem === "short" && t("account.errors.short")}
                    >
                        {(fieldProps) => (
                            <PasswordInput
                                {...fieldProps}
                                autoComplete="new-password"
                                required
                                value={form.password}
                                onChange={handleOnFieldChange("password")}
                            />
                        )}
                    </Field>
                    <Field label={t("account.repeatPassword")} error={problem === "mismatch" && t("account.errors.mismatch")}>
                        {(fieldProps) => (
                            <PasswordInput
                                {...fieldProps}
                                autoComplete="new-password"
                                required
                                value={form.repeat}
                                onChange={handleOnFieldChange("repeat")}
                            />
                        )}
                    </Field>
                    <Checkbox
                        label={t("account.emails.optIn")}
                        checked={form.reminders}
                        onChange={(event) => setForm({ ...form, reminders: event.target.checked })}
                    />
                    {captcha.widget}
                    <Button type="submit" $block disabled={state.busy || !captcha.ready}>
                        {t("account.submitRegister")}
                    </Button>
                </Stack>
            </form>
            <Styled.Divider>{t("account.or")}</Styled.Divider>
            <GoogleButton />
            <Styled.Switch>
                {t("account.haveAccount")}{" "}
                <button type="button" onClick={() => onSwitch("login")}>
                    {t("account.login")}
                </button>
            </Styled.Switch>
        </Stack>
    );
};

export default RegisterForm;
